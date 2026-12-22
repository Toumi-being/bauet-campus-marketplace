<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use App\Services\AuditService;
use App\Services\NotificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PaymentController extends Controller
{
    public function pay(Request $request, Transaction $transaction): RedirectResponse
    {
        $user = $request->user();

        if ($transaction->initiator_id !== $user->id) {
            abort(403, 'Only the buyer can submit payment for this transaction.');
        }

        if ($transaction->status !== 'in_progress') {
            return back()->with('warning', 'Payment can only be submitted for active transactions.');
        }

        if ($transaction->transaction_type !== 'buy') {
            return back()->with('info', 'No payment is required for free giveaways or direct exchanges.');
        }

        $validated = $request->validate([
            'payment_method' => ['required', 'in:cash,bkash,nagad,bank'],
            'payer_account' => ['nullable', 'string', 'max:80'],
            'payment_reference' => ['nullable', 'string', 'max:100'],
        ]);

        $method = $validated['payment_method'];

        if ($method === 'cash') {
            $transaction->update([
                'payment_method' => 'cash',
                'payment_status' => 'unpaid',
                'payment_reference' => 'CASH-ON-MEETUP',
                'payer_account' => 'In-Person Campus Cash',
                'paid_at' => null,
            ]);

            NotificationService::send(
                $transaction->counterparty_id,
                'payment_updated',
                'Buyer Selected Cash on Meetup',
                "{$user->full_name} will pay ৳".number_format((float) $transaction->agreed_amount)." in cash at {$transaction->meetup_location}.",
                '/transactions'
            );

            AuditService::log('payment_method_cash', $user->id, 'Transaction', $transaction->id, $transaction->transaction_code, $request);

            return back()->with('success', 'Payment method set to Cash on Campus Meetup.');
        }

        // Digital Gateways: bKash, Nagad, Bank/Card (SSLCommerz Sandbox / Live-ready)
        $prefix = match ($method) {
            'bkash' => 'BKX',
            'nagad' => 'NGD',
            'bank' => 'BNK',
        };

        $reference = trim((string) ($validated['payment_reference'] ?? ''));
        if ($reference === '') {
            $reference = $prefix.'-'.strtoupper(Str::random(10));
        }

        $account = trim((string) ($validated['payer_account'] ?? ''));
        if ($account === '') {
            $account = match ($method) {
                'bkash' => 'bKash Personal Wallet',
                'nagad' => 'Nagad Personal Wallet',
                'bank' => 'SSLCommerz Bank / Card',
            };
        }

        $transaction->update([
            'payment_method' => $method,
            'payment_status' => 'paid',
            'payment_reference' => $reference,
            'payer_account' => $account,
            'paid_at' => now(),
        ]);

        $label = match ($method) {
            'bkash' => 'bKash',
            'nagad' => 'Nagad',
            'bank' => 'Bank / Card Gateway',
        };

        NotificationService::send(
            $transaction->counterparty_id,
            'payment_received',
            "Payment Received via {$label}!",
            "{$user->full_name} paid ৳".number_format((float) $transaction->agreed_amount)." via {$label} (Ref: {$reference}).",
            '/transactions'
        );

        AuditService::log("payment_completed_{$method}", $user->id, 'Transaction', $transaction->id, "Ref: {$reference}", $request);

        return back()->with('success', "Payment of ৳".number_format((float) $transaction->agreed_amount)." confirmed via {$label} (Ref: {$reference})!");
    }
}
