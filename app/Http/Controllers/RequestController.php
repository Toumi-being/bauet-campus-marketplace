<?php

namespace App\Http\Controllers;

use App\Models\BuyRequest;
use App\Models\ExchangeRequest;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\TransactionItem;
use App\Services\AuditService;
use App\Services\NotificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class RequestController extends Controller
{
    public function index(Request $request): Response
    {
        $userId = $request->user()->id;

        $incomingBuy = BuyRequest::with(['product.images', 'buyer:id,full_name,department,student_id'])
            ->whereHas('product', fn ($q) => $q->where('seller_id', $userId))
            ->latest()
            ->get();

        $outgoingBuy = BuyRequest::with(['product.images', 'product.seller:id,full_name,department'])
            ->where('buyer_id', $userId)
            ->latest()
            ->get();

        $incomingExchange = ExchangeRequest::with([
            'targetProduct.images',
            'offeredProduct.images',
            'requester:id,full_name,department,student_id',
        ])
            ->where('owner_id', $userId)
            ->latest()
            ->get();

        $outgoingExchange = ExchangeRequest::with([
            'targetProduct.images',
            'offeredProduct.images',
            'owner:id,full_name,department',
        ])
            ->where('requester_id', $userId)
            ->latest()
            ->get();

        return Inertia::render('Requests/Index', [
            'incomingBuy' => $incomingBuy,
            'outgoingBuy' => $outgoingBuy,
            'incomingExchange' => $incomingExchange,
            'outgoingExchange' => $outgoingExchange,
        ]);
    }

    public function storeBuy(Request $request, Product $product): RedirectResponse
    {
        $user = $request->user();

        if ($product->seller_id === $user->id) {
            return back()->with('error', 'You cannot request to buy your own product.');
        }

        if (! $product->isAvailable()) {
            return back()->with('error', 'This product is no longer available for new requests.');
        }

        $duplicate = BuyRequest::where('product_id', $product->id)
            ->where('buyer_id', $user->id)
            ->where('status', 'pending')
            ->exists();

        if ($duplicate) {
            return back()->with('warning', 'You already have a pending request on this item.');
        }

        $validated = $request->validate([
            'offered_price' => ['nullable', 'numeric', 'min:0', 'max:1000000'],
            'proposed_meetup' => ['required', 'string', 'max:150'],
            'payment_method' => ['nullable', 'in:cash,bkash,nagad,bank'],
            'message' => ['nullable', 'string', 'max:1000'],
        ]);

        $offer = $product->listing_type === 'giveaway' ? 0.00 : (float) ($validated['offered_price'] ?? $product->price);
        $paymentMethod = $product->listing_type === 'giveaway' ? 'cash' : ($validated['payment_method'] ?? 'cash');

        $buyReq = BuyRequest::create([
            'product_id' => $product->id,
            'buyer_id' => $user->id,
            'offered_price' => $offer,
            'proposed_meetup' => trim($validated['proposed_meetup']),
            'payment_method' => $paymentMethod,
            'message' => $validated['message'] ?? null,
            'status' => 'pending',
        ]);

        NotificationService::send(
            $product->seller_id,
            'buy_request',
            'New Buy Request Received',
            "{$user->full_name} requested \"{$product->title}\" (৳".number_format($offer).').',
            '/requests'
        );

        AuditService::log('buy_request_created', $user->id, 'BuyRequest', $buyReq->id, $product->title, $request);

        return back()->with('success', 'Your request has been sent to the seller!');
    }

    public function acceptBuy(Request $request, BuyRequest $buyRequest): RedirectResponse
    {
        $user = $request->user();

        $tx = DB::transaction(function () use ($buyRequest, $user) {
            $req = BuyRequest::whereKey($buyRequest->id)->lockForUpdate()->firstOrFail();
            $product = Product::whereKey($req->product_id)->lockForUpdate()->firstOrFail();

            if ($product->seller_id !== $user->id) {
                abort(403, 'Only the seller can accept this request.');
            }

            if ($req->status !== 'pending' || ! $product->isAvailable()) {
                abort(409, 'This product has already been reserved or the request is no longer pending.');
            }

            $req->update(['status' => 'accepted']);
            $product->update(['status' => 'reserved']);

            // Reject all competing pending buy & exchange requests on this product
            $otherBuys = BuyRequest::where('product_id', $product->id)
                ->where('id', '!=', $req->id)
                ->where('status', 'pending')
                ->get();

            foreach ($otherBuys as $other) {
                $other->update(['status' => 'rejected']);
                NotificationService::send(
                    $other->buyer_id,
                    'buy_request_rejected',
                    'Product Reserved by Another Student',
                    "\"{$product->title}\" was reserved for another student.",
                    '/requests'
                );
            }

            ExchangeRequest::where(function ($q) use ($product) {
                $q->where('target_product_id', $product->id)->orWhere('offered_product_id', $product->id);
            })->where('status', 'pending')->update(['status' => 'rejected']);

            $tx = Transaction::create([
                'transaction_code' => 'BAUET-'.strtoupper(Str::random(8)),
                'transaction_type' => $product->listing_type === 'giveaway' ? 'giveaway' : 'buy',
                'buy_request_id' => $req->id,
                'initiator_id' => $req->buyer_id,
                'counterparty_id' => $product->seller_id,
                'agreed_amount' => $req->offered_price,
                'payment_method' => $req->payment_method ?: 'cash',
                'payment_status' => $product->listing_type === 'giveaway' ? 'paid' : 'unpaid',
                'meetup_location' => $req->proposed_meetup ?: $product->meetup_location,
                'status' => 'in_progress',
            ]);

            TransactionItem::create([
                'transaction_id' => $tx->id,
                'product_id' => $product->id,
                'from_user_id' => $product->seller_id,
                'to_user_id' => $req->buyer_id,
                'item_role' => 'primary',
                'agreed_price' => $req->offered_price,
            ]);

            NotificationService::send(
                $req->buyer_id,
                'buy_request_accepted',
                'Your Request Was Accepted!',
                "\"{$product->title}\" is now reserved for you. Meet at {$tx->meetup_location}.",
                '/transactions'
            );

            return $tx;
        });

        AuditService::log('buy_request_accepted', $user->id, 'Transaction', $tx->id, $tx->transaction_code, $request);

        return redirect()->route('transactions.index')
            ->with('success', 'Request accepted and item reserved! Confirm handoff once you meet on campus.');
    }

    public function rejectBuy(Request $request, BuyRequest $buyRequest): RedirectResponse
    {
        $buyRequest->load('product');
        if ($buyRequest->product->seller_id !== $request->user()->id) {
            abort(403, 'Unauthorized.');
        }

        if ($buyRequest->status !== 'pending') {
            return back()->with('warning', 'Only pending requests can be rejected.');
        }

        $buyRequest->update(['status' => 'rejected']);
        NotificationService::send(
            $buyRequest->buyer_id,
            'buy_request_rejected',
            'Buy Request Declined',
            "Your request for \"{$buyRequest->product->title}\" was declined by the seller.",
            '/requests'
        );

        return back()->with('info', 'Request declined.');
    }

    public function cancelBuy(Request $request, BuyRequest $buyRequest): RedirectResponse
    {
        if ($buyRequest->buyer_id !== $request->user()->id) {
            abort(403, 'Unauthorized.');
        }

        if ($buyRequest->status !== 'pending') {
            return back()->with('warning', 'Only pending requests can be cancelled.');
        }

        $buyRequest->update(['status' => 'cancelled']);
        return back()->with('info', 'Buy request cancelled.');
    }

    public function storeExchange(Request $request, Product $product): RedirectResponse
    {
        $user = $request->user();

        if ($product->seller_id === $user->id) {
            return back()->with('error', 'You cannot propose an exchange with your own product.');
        }

        if (! $product->isAvailable()) {
            return back()->with('error', 'This target product is no longer available.');
        }

        $validated = $request->validate([
            'offered_product_id' => ['required', 'exists:products,id'],
            'proposed_meetup' => ['required', 'string', 'max:150'],
            'message' => ['nullable', 'string', 'max:1000'],
        ]);

        $offered = Product::findOrFail($validated['offered_product_id']);
        if ($offered->seller_id !== $user->id || ! $offered->isAvailable() || $offered->id === $product->id) {
            return back()->with('error', 'You must offer an available product that you own.');
        }

        $duplicate = ExchangeRequest::where('target_product_id', $product->id)
            ->where('offered_product_id', $offered->id)
            ->where('requester_id', $user->id)
            ->where('status', 'pending')
            ->exists();

        if ($duplicate) {
            return back()->with('warning', 'You already sent an exchange request with this item.');
        }

        $exchange = ExchangeRequest::create([
            'target_product_id' => $product->id,
            'offered_product_id' => $offered->id,
            'requester_id' => $user->id,
            'owner_id' => $product->seller_id,
            'proposed_meetup' => trim($validated['proposed_meetup']),
            'message' => $validated['message'] ?? null,
            'status' => 'pending',
        ]);

        NotificationService::send(
            $product->seller_id,
            'exchange_request',
            'New Product Exchange Proposal',
            "{$user->full_name} offered \"{$offered->title}\" in exchange for \"{$product->title}\".",
            '/requests'
        );

        AuditService::log('exchange_request_created', $user->id, 'ExchangeRequest', $exchange->id, "{$offered->title} <-> {$product->title}", $request);

        return back()->with('success', 'Exchange proposal sent!');
    }

    public function acceptExchange(Request $request, ExchangeRequest $exchangeRequest): RedirectResponse
    {
        $user = $request->user();

        $tx = DB::transaction(function () use ($exchangeRequest, $user) {
            $req = ExchangeRequest::whereKey($exchangeRequest->id)->lockForUpdate()->firstOrFail();

            if ($req->owner_id !== $user->id) {
                abort(403, 'Only the target product owner can accept this exchange.');
            }

            $ids = [$req->target_product_id, $req->offered_product_id];
            sort($ids);
            $lockedProducts = Product::whereIn('id', $ids)->lockForUpdate()->get()->keyBy('id');

            $target = $lockedProducts[$req->target_product_id] ?? null;
            $offered = $lockedProducts[$req->offered_product_id] ?? null;

            if ($req->status !== 'pending' || ! $target?->isAvailable() || ! $offered?->isAvailable()) {
                abort(409, 'One of the products in this exchange is no longer available.');
            }

            $req->update(['status' => 'accepted']);
            $target->update(['status' => 'reserved']);
            $offered->update(['status' => 'reserved']);

            // Reject competing pending requests on either product
            BuyRequest::whereIn('product_id', $ids)->where('status', 'pending')->update(['status' => 'rejected']);
            ExchangeRequest::where('id', '!=', $req->id)
                ->where('status', 'pending')
                ->where(function ($q) use ($ids) {
                    $q->whereIn('target_product_id', $ids)->orWhereIn('offered_product_id', $ids);
                })
                ->update(['status' => 'rejected']);

            $tx = Transaction::create([
                'transaction_code' => 'BAUET-EX-'.strtoupper(Str::random(6)),
                'transaction_type' => 'exchange',
                'exchange_request_id' => $req->id,
                'initiator_id' => $req->requester_id,
                'counterparty_id' => $req->owner_id,
                'agreed_amount' => 0.00,
                'meetup_location' => $req->proposed_meetup ?: $target->meetup_location,
                'status' => 'in_progress',
            ]);

            TransactionItem::create([
                'transaction_id' => $tx->id,
                'product_id' => $target->id,
                'from_user_id' => $req->owner_id,
                'to_user_id' => $req->requester_id,
                'item_role' => 'primary',
                'agreed_price' => 0.00,
            ]);

            TransactionItem::create([
                'transaction_id' => $tx->id,
                'product_id' => $offered->id,
                'from_user_id' => $req->requester_id,
                'to_user_id' => $req->owner_id,
                'item_role' => 'exchange_offer',
                'agreed_price' => 0.00,
            ]);

            NotificationService::send(
                $req->requester_id,
                'exchange_accepted',
                'Exchange Proposal Accepted!',
                "Both items are now reserved. Meet at {$tx->meetup_location} and confirm handoff.",
                '/transactions'
            );

            return $tx;
        });

        AuditService::log('exchange_accepted', $user->id, 'Transaction', $tx->id, $tx->transaction_code, $request);

        return redirect()->route('transactions.index')
            ->with('success', 'Exchange accepted and both items reserved! Both students must confirm to complete.');
    }

    public function rejectExchange(Request $request, ExchangeRequest $exchangeRequest): RedirectResponse
    {
        if ($exchangeRequest->owner_id !== $request->user()->id) {
            abort(403, 'Unauthorized.');
        }

        if ($exchangeRequest->status !== 'pending') {
            return back()->with('warning', 'Only pending exchange requests can be declined.');
        }

        $exchangeRequest->update(['status' => 'rejected']);
        NotificationService::send(
            $exchangeRequest->requester_id,
            'exchange_rejected',
            'Exchange Proposal Declined',
            'Your campus exchange proposal was declined.',
            '/requests'
        );

        return back()->with('info', 'Exchange request declined.');
    }

    public function cancelExchange(Request $request, ExchangeRequest $exchangeRequest): RedirectResponse
    {
        if ($exchangeRequest->requester_id !== $request->user()->id) {
            abort(403, 'Unauthorized.');
        }

        if ($exchangeRequest->status !== 'pending') {
            return back()->with('warning', 'Only pending exchange requests can be cancelled.');
        }

        $exchangeRequest->update(['status' => 'cancelled']);
        return back()->with('info', 'Exchange proposal cancelled.');
    }
}
