<?php

namespace App\Http\Controllers;

use App\Models\Favorite;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FavoriteController extends Controller
{
    public function index(Request $request): Response
    {
        $favorites = Favorite::with([
            'product.category:id,name,slug',
            'product.seller:id,full_name,department',
            'product.images',
        ])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get()
            ->pluck('product')
            ->filter()
            ->map(function (Product $p) {
                $p->setAttribute('is_favorited', true);
                return $p;
            })
            ->values();

        return Inertia::render('Marketplace/Wishlist', [
            'products' => $favorites,
        ]);
    }

    public function toggle(Request $request, Product $product): RedirectResponse
    {
        $existing = Favorite::where('user_id', $request->user()->id)
            ->where('product_id', $product->id)
            ->first();

        if ($existing) {
            $existing->delete();
            return back()->with('info', 'Removed from your wishlist.');
        }

        Favorite::create([
            'user_id' => $request->user()->id,
            'product_id' => $product->id,
        ]);

        return back()->with('success', 'Saved to your wishlist!');
    }
}
