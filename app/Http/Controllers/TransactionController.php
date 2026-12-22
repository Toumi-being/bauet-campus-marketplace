<?php

namespace App\Http\Controllers;

use App\Models\Review;
use App\Models\Transaction;
use App\Services\AuditService;
use App\Services\NotificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class TransactionController extends Controller
{
    public function index(Request $request): Response
    {
        $userId = $request->user()->id;

        $transactions = Transaction::with([
            'initiator:id,full_name,department,phone',
            'counterparty:id,full_name,department,phone',
            'items.product.images',
            'reviews',
        ])
            ->where(function ($q) use ($userId) {
                $q->where('initiator_id', $userId)->orWhere('counterparty_id', $userId);
            })
            ->latest()
            ->get()
            ->map(function (Transaction $tx) use ($userId) {
                $tx->setAttribute('my_role', $tx->initiator_id === $userId ? 'initiator' : 'counterparty');
                $tx->setAttribute('has_reviewed', $tx->reviews->contains('reviewer_id', $userId));
                return $tx;
            });

        return Inertia::render('Transactions/Index', [
            'transactions' => $transactions,
        ]);
    }

    public function confirm(Request $request, Transaction $transaction): RedirectResponse
    {
        $user = $request->user();

        if (! $transaction->involvesUser($user->id)) {
            abort(403, 'You are not a participant in this transaction.');
        }

        if ($transaction->status !== 'in_progress') {
            return back()->with('warning', 'This transaction is already finalized.');
        }

        $completedNow = DB::transaction(function () use ($transaction, $user) {
            $tx = Transaction::with(['items.product', 'buyRequest', 'exchangeRequest'])
                ->whereKey($transaction->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($tx->initiator_id === $user->id) {
                $tx->initiator_confirmed = true;
                if ($tx->exchangeRequest) {
                    $tx->exchangeRequest->update(['requester_confirmed' => true]);
                }
            } else {
                $tx->counterparty_confirmed = true;
                if ($tx->exchangeRequest) {
                    $tx->exchangeRequest->update(['owner_confirmed' => true]);
                }
            }

            $bothConfirmed = $tx->initiator_confirmed && $tx->counterparty_confirmed;

            if ($bothConfirmed) {
                $tx->status = 'completed';
                $tx->completed_at = now();
                if ($tx->payment_method === 'cash' && $tx->payment_status !== 'paid') {
                    $tx->payment_status = 'paid';
                    $tx->payment_reference = $tx->payment_reference ?: 'CASH-HANDOFF-VERIFIED';
                    $tx->paid_at = now();
                }
                $tx->save();

                $finalProductStatus = $tx->transaction_type === 'exchange' ? 'exchanged' : 'sold';
                foreach ($tx->items as $item) {
                    $item->product?->update(['status' => $finalProductStatus]);
                }

                $tx->buyRequest?->update(['status' => 'completed']);
                $tx->exchangeRequest?->update(['status' => 'completed']);

                foreach ([$tx->initiator_id, $tx->counterparty_id] as $participantId) {
                    NotificationService::send(
                        $participantId,
                        'transaction_completed',
                        'Campus Transaction Completed!',
                        "Transaction {$tx->transaction_code} is complete. You can now leave a verified review.",
                        '/transactions'
                    );
                }

                return true;
            }

            $tx->save();
            $otherUserId = $tx->initiator_id === $user->id ? $tx->counterparty_id : $tx->initiator_id;
            NotificationService::send(
                $otherUserId,
                'handoff_confirmed',
                'Partner Confirmed Handoff',
                "{$user->full_name} confirmed handoff for {$tx->transaction_code}. Please confirm on your side to complete.",
                '/transactions'
            );

            return false;
        });

        AuditService::log(
            $completedNow ? 'transaction_completed' : 'transaction_confirmed',
            $user->id,
            'Transaction',
            $transaction->id,
            $transaction->transaction_code,
            $request
        );

        return back()->with(
            'success',
            $completedNow
                ? 'Both students confirmed! Transaction completed — you can now leave a review.'
                : 'Your handoff confirmation is recorded. Waiting for the other student to confirm.'
        );
    }

    public function cancel(Request $request, Transaction $transaction): RedirectResponse
    {
        $user = $request->user();

        if (! $transaction->involvesUser($user->id)) {
            abort(403, 'Unauthorized.');
        }

        if ($transaction->status !== 'in_progress') {
            return back()->with('warning', 'Only in-progress transactions can be cancelled.');
        }

        DB::transaction(function () use ($transaction, $user) {
            $tx = Transaction::with(['items.product', 'buyRequest', 'exchangeRequest'])
                ->whereKey($transaction->id)
                ->lockForUpdate()
                ->firstOrFail();

            $tx->update(['status' => 'cancelled']);
            foreach ($tx->items as $item) {
                if ($item->product && $item->product->status === 'reserved') {
                    $item->product->update(['status' => 'available']);
                }
            }
            $tx->buyRequest?->update(['status' => 'cancelled']);
            $tx->exchangeRequest?->update(['status' => 'cancelled']);

            $otherUserId = $tx->initiator_id === $user->id ? $tx->counterparty_id : $tx->initiator_id;
            NotificationService::send(
                $otherUserId,
                'transaction_cancelled',
                'Transaction Cancelled',
                "{$user->full_name} cancelled transaction {$tx->transaction_code}. Reserved items are now available again.",
                '/transactions'
            );
        });

        AuditService::log('transaction_cancelled', $user->id, 'Transaction', $transaction->id, $transaction->transaction_code, $request);

        return back()->with('info', 'Transaction cancelled and reserved items returned to available.');
    }
}
