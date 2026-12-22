<?php

namespace App\Http\Controllers;

use App\Models\Message;
use App\Models\Product;
use App\Models\User;
use App\Services\NotificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MessageController extends Controller
{
    public function index(Request $request): Response
    {
        $userId = $request->user()->id;
        $withUserId = $request->query('with') ? (int) $request->query('with') : null;
        $productId = $request->query('product') ? (int) $request->query('product') : null;

        $allMessages = Message::with([
            'sender:id,full_name,department,avatar_path',
            'receiver:id,full_name,department,avatar_path',
            'product:id,title,slug',
        ])
            ->where(function ($q) use ($userId) {
                $q->where('sender_id', $userId)->orWhere('receiver_id', $userId);
            })
            ->latest()
            ->get();

        // Build distinct conversation partners
        $conversations = [];
        foreach ($allMessages as $msg) {
            $partner = $msg->sender_id === $userId ? $msg->receiver : $msg->sender;
            if (! $partner) {
                continue;
            }
            if (! isset($conversations[$partner->id])) {
                $conversations[$partner->id] = [
                    'partner' => $partner,
                    'last_message' => $msg->body,
                    'last_at' => $msg->created_at->diffForHumans(),
                    'unread' => 0,
                ];
            }
            if ($msg->receiver_id === $userId && ! $msg->is_read) {
                $conversations[$partner->id]['unread']++;
            }
        }

        if (! $withUserId && ! empty($conversations)) {
            $withUserId = array_key_first($conversations);
        }

        $activePartner = null;
        $thread = collect();

        if ($withUserId && $withUserId !== $userId) {
            $activePartner = User::select('id', 'full_name', 'department', 'batch', 'avatar_path')
                ->find($withUserId);

            if ($activePartner) {
                Message::where('sender_id', $activePartner->id)
                    ->where('receiver_id', $userId)
                    ->where('is_read', false)
                    ->update(['is_read' => true]);

                if (isset($conversations[$activePartner->id])) {
                    $conversations[$activePartner->id]['unread'] = 0;
                }

                $thread = Message::with('product:id,title,slug')
                    ->where(function ($q) use ($userId, $activePartner) {
                        $q->where(fn ($q1) => $q1->where('sender_id', $userId)->where('receiver_id', $activePartner->id))
                            ->orWhere(fn ($q2) => $q2->where('sender_id', $activePartner->id)->where('receiver_id', $userId));
                    })
                    ->orderBy('created_at')
                    ->get();
            }
        }

        $contextProduct = $productId ? Product::select('id', 'title', 'slug')->find($productId) : null;

        return Inertia::render('Messages/Index', [
            'conversations' => array_values($conversations),
            'activePartner' => $activePartner,
            'thread' => $thread,
            'contextProduct' => $contextProduct,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'receiver_id' => ['required', 'exists:users,id', 'different:sender_id'],
            'product_id' => ['nullable', 'exists:products,id'],
            'body' => ['required', 'string', 'min:1', 'max:2000'],
        ]);

        if ((int) $validated['receiver_id'] === $user->id) {
            return back()->with('error', 'You cannot message yourself.');
        }

        Message::create([
            'sender_id' => $user->id,
            'receiver_id' => (int) $validated['receiver_id'],
            'product_id' => $validated['product_id'] ?? null,
            'body' => trim($validated['body']),
            'is_read' => false,
        ]);

        NotificationService::send(
            (int) $validated['receiver_id'],
            'new_message',
            "New Message from {$user->full_name}",
            mb_strimwidth(trim($validated['body']), 0, 90, '...'),
            "/messages?with={$user->id}"
        );

        return redirect()->route('messages.index', ['with' => $validated['receiver_id']])
            ->with('success', 'Message sent.');
    }
}
