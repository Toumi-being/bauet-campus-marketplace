<?php

namespace App\Http\Controllers;

use App\Models\BuyRequest;
use App\Models\CartItem;
use App\Models\Coupon;
use App\Models\Product;
use App\Services\AuditService;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class CartController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        $items = CartItem::with([
            'product.images' => fn ($q) => $q->orderBy('sort_order'),
            'product.seller:id,full_name,department,is_verified',
            'product.category:id,name',
        ])
            ->where('user_id', $user->id)
            ->latest()
            ->get()
            ->filter(fn (CartItem $item) => $item->product && $item->product->status === 'available')
            ->values();

        $coupons = Coupon::where('is_active', true)
            ->where(function ($q) {
                $q->whereNull('expires_at')->orWhere('expires_at', '>', now());
            })
            ->get(['id', 'code', 'description', 'discount_type', 'discount_value', 'min_order']);

        return Inertia::render('Cart/Index', [
            'items' => $items,
            'coupons' => $coupons,
            'campusSpots' => ProductController::CAMPUS_SPOTS,
        ]);
    }

    public function add(Request $request, Product $product): RedirectResponse
    {
        $user = $request->user();

        if ($product->seller_id === $user->id) {
            return back()->with('warning', 'You cannot add your own listing to the cart.');
        }

        if ($product->status !== 'available') {
            return back()->with('warning', 'This item is no longer available.');
        }

        CartItem::firstOrCreate(
            ['user_id' => $user->id, 'product_id' => $product->id],
            ['offered_price' => $product->listing_type === 'giveaway' ? 0 : $product->price]
        );

        Cache::forget("nav_counts_u{$user->id}");

        return back()->with('success', "Added \"{$product->title}\" to your Campus Cart!");
    }

    public function remove(Request $request, Product $product): RedirectResponse
    {
        CartItem::where('user_id', $request->user()->id)
            ->where('product_id', $product->id)
            ->delete();

        Cache::forget("nav_counts_u{$request->user()->id}");

        return back()->with('info', 'Item removed from cart.');
    }

    public function validateCoupon(Request $request): JsonResponse
    {
        $code = strtoupper(trim((string) $request->input('code', '')));
        $subtotal = (float) $request->input('subtotal', 0);

        $coupon = Coupon::where('code', $code)->first();
        if (! $coupon || ! $coupon->isValidFor($subtotal)) {
            return response()->json([
                'valid' => false,
                'message' => $coupon && $subtotal < (float) $coupon->min_order
                    ? 'Minimum order ৳'.number_format((float) $coupon->min_order).' required for this code.'
                    : 'Invalid or expired promo code.',
            ], 422);
        }

        $discount = $coupon->calculateDiscount($subtotal);

        return response()->json([
            'valid' => true,
            'code' => $coupon->code,
            'description' => $coupon->description,
            'discount' => $discount,
            'total' => max(0, round($subtotal - $discount, 2)),
        ]);
    }

    public function checkout(Request $request): RedirectResponse
    {
        $user = $request->user();
        $validated = $request->validate([
            'proposed_meetup' => ['required', 'string', 'max:150'],
            'payment_method' => ['required', 'in:bkash,nagad,bank,cash'],
            'coupon_code' => ['nullable', 'string', 'max:40'],
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $cartItems = CartItem::with('product')
            ->where('user_id', $user->id)
            ->get()
            ->filter(fn (CartItem $ci) => $ci->product && $ci->product->status === 'available' && $ci->product->seller_id !== $user->id);

        if ($cartItems->isEmpty()) {
            return back()->with('warning', 'Your cart has no available items to check out.');
        }

        $subtotal = (float) $cartItems->sum(fn (CartItem $ci) => $ci->product->listing_type === 'giveaway' ? 0 : (float) $ci->product->price);
        $coupon = null;
        $discountTotal = 0.0;

        if (! empty($validated['coupon_code'])) {
            $candidate = Coupon::where('code', strtoupper(trim($validated['coupon_code'])))->first();
            if ($candidate && $candidate->isValidFor($subtotal)) {
                $coupon = $candidate;
                $discountTotal = $candidate->calculateDiscount($subtotal);
            }
        }

        $createdCount = 0;

        DB::transaction(function () use ($user, $cartItems, $validated, $subtotal, $coupon, $discountTotal, &$createdCount, $request) {
            foreach ($cartItems as $ci) {
                $product = $ci->product;
                $itemPrice = $product->listing_type === 'giveaway' ? 0.0 : (float) $product->price;

                // Distribute coupon discount proportionally across paid items
                if ($discountTotal > 0 && $subtotal > 0 && $itemPrice > 0) {
                    $share = round(($itemPrice / $subtotal) * $discountTotal, 2);
                    $itemPrice = max(0, round($itemPrice - $share, 2));
                }

                $alreadyPending = BuyRequest::where('product_id', $product->id)
                    ->where('buyer_id', $user->id)
                    ->where('status', 'pending')
                    ->exists();

                if (! $alreadyPending) {
                    $noteParts = [];
                    if ($coupon) {
                        $noteParts[] = "Promo {$coupon->code} applied";
                    }
                    if (! empty($validated['note'])) {
                        $noteParts[] = trim($validated['note']);
                    }

                    BuyRequest::create([
                        'product_id' => $product->id,
                        'buyer_id' => $user->id,
                        'offered_price' => $itemPrice,
                        'payment_method' => $validated['payment_method'],
                        'proposed_meetup' => $validated['proposed_meetup'],
                        'message' => implode(' — ', $noteParts) ?: 'Multi-item Campus Cart Checkout',
                        'status' => 'pending',
                    ]);

                    NotificationService::send(
                        $product->seller_id,
                        'buy_request',
                        'New Campus Cart Order Request',
                        "{$user->full_name} requested \"{$product->title}\" for ৳".number_format($itemPrice)." ({$validated['payment_method']}).",
                        '/requests'
                    );

                    $createdCount++;
                }
            }

            if ($coupon && $createdCount > 0) {
                $coupon->increment('used_count');
            }

            CartItem::where('user_id', $user->id)->delete();
            AuditService::log('cart_checkout', $user->id, 'Cart', null, "Checked out {$createdCount} item(s)", $request);
        });

        Cache::forget("nav_counts_u{$user->id}");

        return redirect()->route('requests.index')
            ->with('success', "Checkout complete! Sent {$createdCount} buy request(s) to campus sellers.");
    }
}
