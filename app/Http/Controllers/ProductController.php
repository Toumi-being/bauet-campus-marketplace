<?php

namespace App\Http\Controllers;

use App\Models\BuyRequest;
use App\Models\CartItem;
use App\Models\Category;
use App\Models\Favorite;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductQuestion;
use App\Models\Review;
use App\Services\AuditService;
use App\Services\NotificationService;
use App\Services\UploadService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public const CAMPUS_SPOTS = [
        'BAUET Central Library',
        'BAUET Cafeteria',
        'Academic Building Lobby',
        'Boral Hall Gate',
        'Bonolota Hall Gate',
        'BAUET Main Gate (Qadirabad)',
    ];

    public function create(): Response
    {
        return Inertia::render('Marketplace/Form', [
            'product' => null,
            'categories' => Category::where('is_active', true)->orderBy('name')->get(['id', 'name']),
            'campusSpots' => self::CAMPUS_SPOTS,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'min:4', 'max:160'],
            'category_id' => ['required', 'exists:categories,id'],
            'listing_type' => ['required', 'in:sell,exchange,giveaway,wanted'],
            'price' => ['nullable', 'numeric', 'min:0', 'max:1000000'],
            'original_price' => ['nullable', 'numeric', 'min:0', 'max:1000000'],
            'is_negotiable' => ['boolean'],
            'item_condition' => ['required', 'in:new,like_new,good,fair,used'],
            'meetup_location' => ['required', 'string', 'max:140'],
            'exchange_preference' => ['nullable', 'string', 'max:255'],
            'description' => ['required', 'string', 'min:10', 'max:4000'],
            'images' => ['nullable', 'array', 'max:5'],
            'images.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $price = in_array($validated['listing_type'], ['giveaway', 'exchange'], true)
            ? 0.00
            : (float) ($validated['price'] ?? 0);

        $originalPrice = ($validated['listing_type'] === 'sell' && ! empty($validated['original_price']) && (float) $validated['original_price'] > $price)
            ? (float) $validated['original_price']
            : null;

        $product = DB::transaction(function () use ($request, $validated, $price, $originalPrice) {
            $slugBase = Str::slug(Str::limit($validated['title'], 80, '')) ?: 'item';
            $slug = $slugBase.'-'.Str::lower(Str::random(6));

            $product = Product::create([
                'seller_id' => $request->user()->id,
                'category_id' => $validated['category_id'],
                'title' => trim($validated['title']),
                'slug' => $slug,
                'description' => trim($validated['description']),
                'listing_type' => $validated['listing_type'],
                'price' => $price,
                'original_price' => $originalPrice,
                'is_negotiable' => (bool) ($validated['is_negotiable'] ?? true),
                'item_condition' => $validated['item_condition'],
                'meetup_location' => trim($validated['meetup_location']),
                'exchange_preference' => $validated['exchange_preference'] ?? null,
                'status' => 'available',
                'bumped_at' => now(),
            ]);

            if ($request->hasFile('images')) {
                foreach ($request->file('images') as $index => $file) {
                    $stored = UploadService::storeImage($file, 'products');
                    ProductImage::create([
                        'product_id' => $product->id,
                        'image_path' => $stored,
                        'is_primary' => $index === 0,
                        'sort_order' => $index,
                    ]);
                }
            }

            return $product;
        });

        AuditService::log('product_created', $request->user()->id, 'Product', $product->id, $product->title, $request);

        return redirect()->route('products.show', $product->slug)
            ->with('success', 'Your campus listing is now live!');
    }

    public function show(Request $request, string $slug): Response
    {
        $user = $request->user();

        $sellerFields = $user
            ? 'id,full_name,department,batch,hall_or_address,phone,avatar_path,is_verified,created_at'
            : 'id,full_name,department,batch,hall_or_address,avatar_path,is_verified,created_at';

        $product = Product::with([
            'category:id,name,slug',
            "seller:{$sellerFields}",
            'images' => fn ($q) => $q->orderBy('sort_order'),
            'questions.user:id,full_name,department',
            'questions.answerer:id,full_name,department',
        ])->where('slug', $slug)->firstOrFail();

        if ($product->status === 'removed' && (! $user || ! $user->isAdmin())) {
            abort(404, 'This listing has been removed by campus moderation.');
        }

        $product->increment('views_count');

        $isFavorited = $user
            ? Favorite::where('user_id', $user->id)->where('product_id', $product->id)->exists()
            : false;

        $inCart = $user
            ? CartItem::where('user_id', $user->id)->where('product_id', $product->id)->exists()
            : false;

        $sellerReviews = Review::where('reviewee_id', $product->seller_id);
        $sellerRating = round((float) $sellerReviews->avg('rating'), 1);
        $sellerReviewCount = $sellerReviews->count();

        $myAvailableProducts = $user
            ? Product::where('seller_id', $user->id)
                ->where('status', 'available')
                ->where('id', '!=', $product->id)
                ->whereIn('listing_type', ['sell', 'exchange'])
                ->get(['id', 'title', 'price', 'listing_type'])
            : [];

        $hasPendingBuyRequest = $user
            ? BuyRequest::where('product_id', $product->id)
                ->where('buyer_id', $user->id)
                ->where('status', 'pending')
                ->exists()
            : false;

        $related = Product::with(['category:id,name,slug', 'seller:id,full_name,department', 'images'])
            ->where('status', 'available')
            ->where('category_id', $product->category_id)
            ->where('id', '!=', $product->id)
            ->latest()
            ->limit(4)
            ->get();

        return Inertia::render('Marketplace/Show', [
            'product' => $product,
            'isFavorited' => $isFavorited,
            'inCart' => $inCart,
            'isOwner' => $user ? ($product->seller_id === $user->id) : false,
            'sellerStats' => [
                'avgRating' => $sellerRating,
                'reviewCount' => $sellerReviewCount,
            ],
            'myAvailableProducts' => $myAvailableProducts,
            'hasPendingBuyRequest' => $hasPendingBuyRequest,
            'related' => $related,
            'campusSpots' => self::CAMPUS_SPOTS,
        ]);
    }

    public function storeQuestion(Request $request, Product $product): RedirectResponse
    {
        $validated = $request->validate([
            'question' => ['required', 'string', 'min:5', 'max:500'],
        ]);

        $q = ProductQuestion::create([
            'product_id' => $product->id,
            'user_id' => $request->user()->id,
            'question' => trim($validated['question']),
        ]);

        if ($product->seller_id !== $request->user()->id) {
            NotificationService::send(
                $product->seller_id,
                'product_question',
                'New Question on Your Listing',
                "{$request->user()->full_name} asked about \"{$product->title}\": ".Str::limit($q->question, 80),
                "/products/{$product->slug}"
            );
        }

        return back()->with('success', 'Your question has been posted!');
    }

    public function answerQuestion(Request $request, ProductQuestion $question): RedirectResponse
    {
        $product = $question->product;
        if ($product->seller_id !== $request->user()->id && ! $request->user()->isAdmin()) {
            abort(403, 'Only the seller can answer questions on this listing.');
        }

        $validated = $request->validate([
            'answer' => ['required', 'string', 'min:2', 'max:1000'],
        ]);

        $question->update([
            'answer' => trim($validated['answer']),
            'answered_by' => $request->user()->id,
            'answered_at' => now(),
        ]);

        if ($question->user_id !== $request->user()->id) {
            NotificationService::send(
                $question->user_id,
                'question_answered',
                'Seller Answered Your Question',
                "The seller replied on \"{$product->title}\".",
                "/products/{$product->slug}"
            );
        }

        return back()->with('success', 'Answer posted!');
    }

    public function markSold(Request $request, Product $product): RedirectResponse
    {
        if ($product->seller_id !== $request->user()->id && ! $request->user()->isAdmin()) {
            abort(403);
        }

        $product->update(['status' => 'sold']);
        AuditService::log('product_marked_sold', $request->user()->id, 'Product', $product->id, $product->title, $request);

        return back()->with('success', "\"{$product->title}\" marked as Sold.");
    }

    public function relist(Request $request, Product $product): RedirectResponse
    {
        if ($product->seller_id !== $request->user()->id && ! $request->user()->isAdmin()) {
            abort(403);
        }

        if ($product->status === 'removed' && ! $request->user()->isAdmin()) {
            abort(403, 'Removed listings cannot be relisted.');
        }

        $product->update(['status' => 'available', 'bumped_at' => now()]);
        AuditService::log('product_relisted', $request->user()->id, 'Product', $product->id, $product->title, $request);

        return back()->with('success', "\"{$product->title}\" is now live again!");
    }

    public function bump(Request $request, Product $product): RedirectResponse
    {
        if ($product->seller_id !== $request->user()->id && ! $request->user()->isAdmin()) {
            abort(403);
        }

        $product->update(['bumped_at' => now()]);
        AuditService::log('product_bumped', $request->user()->id, 'Product', $product->id, $product->title, $request);

        return back()->with('success', "\"{$product->title}\" bumped to top of the campus feed!");
    }

    public function edit(Request $request, Product $product): Response
    {
        if ($product->seller_id !== $request->user()->id) {
            abort(403, 'You can only edit your own listings.');
        }

        if (! $product->canBeEdited()) {
            abort(409, 'Reserved, sold, or exchanged listings cannot be edited.');
        }

        $product->load('images');

        return Inertia::render('Marketplace/Form', [
            'product' => $product,
            'categories' => Category::where('is_active', true)->orderBy('name')->get(['id', 'name']),
            'campusSpots' => self::CAMPUS_SPOTS,
        ]);
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        if ($product->seller_id !== $request->user()->id) {
            abort(403, 'You can only update your own listings.');
        }

        if (! $product->canBeEdited()) {
            abort(409, 'Reserved, sold, or exchanged listings cannot be modified.');
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'min:4', 'max:160'],
            'category_id' => ['required', 'exists:categories,id'],
            'listing_type' => ['required', 'in:sell,exchange,giveaway,wanted'],
            'price' => ['nullable', 'numeric', 'min:0', 'max:1000000'],
            'original_price' => ['nullable', 'numeric', 'min:0', 'max:1000000'],
            'is_negotiable' => ['boolean'],
            'item_condition' => ['required', 'in:new,like_new,good,fair,used'],
            'meetup_location' => ['required', 'string', 'max:140'],
            'exchange_preference' => ['nullable', 'string', 'max:255'],
            'description' => ['required', 'string', 'min:10', 'max:4000'],
            'images' => ['nullable', 'array', 'max:5'],
            'images.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $price = in_array($validated['listing_type'], ['giveaway', 'exchange'], true)
            ? 0.00
            : (float) ($validated['price'] ?? 0);

        $originalPrice = ($validated['listing_type'] === 'sell' && ! empty($validated['original_price']) && (float) $validated['original_price'] > $price)
            ? (float) $validated['original_price']
            : null;

        DB::transaction(function () use ($request, $product, $validated, $price, $originalPrice) {
            $product->update([
                'category_id' => $validated['category_id'],
                'title' => trim($validated['title']),
                'description' => trim($validated['description']),
                'listing_type' => $validated['listing_type'],
                'price' => $price,
                'original_price' => $originalPrice,
                'is_negotiable' => (bool) ($validated['is_negotiable'] ?? true),
                'item_condition' => $validated['item_condition'],
                'meetup_location' => trim($validated['meetup_location']),
                'exchange_preference' => $validated['exchange_preference'] ?? null,
            ]);

            if ($request->hasFile('images')) {
                $existingCount = $product->images()->count();
                foreach ($request->file('images') as $idx => $file) {
                    if ($existingCount + $idx >= 5) {
                        break;
                    }
                    $stored = UploadService::storeImage($file, 'products');
                    ProductImage::create([
                        'product_id' => $product->id,
                        'image_path' => $stored,
                        'is_primary' => $existingCount === 0 && $idx === 0,
                        'sort_order' => $existingCount + $idx,
                    ]);
                }
            }
        });

        AuditService::log('product_updated', $request->user()->id, 'Product', $product->id, $product->title, $request);

        return redirect()->route('products.show', $product->slug)
            ->with('success', 'Listing updated successfully.');
    }

    public function destroyImage(Request $request, Product $product, ProductImage $image): RedirectResponse
    {
        if ($product->seller_id !== $request->user()->id || $image->product_id !== $product->id) {
            abort(403, 'Unauthorized image removal.');
        }

        UploadService::deletePublicFile($image->image_path);
        $image->delete();

        return back()->with('success', 'Photo removed.');
    }

    public function destroy(Request $request, Product $product): RedirectResponse
    {
        if ($product->seller_id !== $request->user()->id && ! $request->user()->isAdmin()) {
            abort(403, 'You can only delete your own listings.');
        }

        if (! $product->canBeEdited() && ! $request->user()->isAdmin()) {
            abort(409, 'Cannot delete a product that is currently reserved or completed.');
        }

        $title = $product->title;
        $productId = $product->id;

        foreach ($product->images as $img) {
            UploadService::deletePublicFile($img->image_path);
        }

        $product->delete();
        AuditService::log('product_deleted', $request->user()->id, 'Product', $productId, $title, $request);

        return redirect()->route('dashboard')->with('success', 'Listing deleted successfully.');
    }
}
