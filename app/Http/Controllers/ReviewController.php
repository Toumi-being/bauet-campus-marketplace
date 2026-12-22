<?php

namespace App\Http\Controllers;

use App\Models\Review;
use App\Models\Transaction;
use App\Services\AuditService;
use App\Services\NotificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function store(Request $request, Transaction $transaction): RedirectResponse
    {
        $user = $request->user();

        if (! $transaction->involvesUser($user->id)) {
            abort(403, 'You can only review transactions you participated in.');
        }

        if ($transaction->status !== 'completed') {
            return back()->with('error', 'Reviews are only allowed after a transaction is completed.');
        }

        $exists = Review::where('transaction_id', $transaction->id)
            ->where('reviewer_id', $user->id)
            ->exists();

        if ($exists) {
            return back()->with('warning', 'You have already reviewed this transaction.');
        }

        $validated = $request->validate([
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'comment' => ['nullable', 'string', 'max:1000'],
        ]);

        $revieweeId = $transaction->initiator_id === $user->id
            ? $transaction->counterparty_id
            : $transaction->initiator_id;

        $review = Review::create([
            'transaction_id' => $transaction->id,
            'reviewer_id' => $user->id,
            'reviewee_id' => $revieweeId,
            'rating' => (int) $validated['rating'],
            'comment' => $validated['comment'] ?? null,
        ]);

        NotificationService::send(
            $revieweeId,
            'new_review',
            "You Received a {$review->rating}-Star Review!",
            "{$user->full_name} rated your campus transaction ({$transaction->transaction_code}).",
            "/students/{$revieweeId}"
        );

        AuditService::log('review_submitted', $user->id, 'Review', $review->id, "Rating: {$review->rating}", $request);

        return back()->with('success', 'Thank you! Your verified review has been published.');
    }
}
