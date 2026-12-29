<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Auth\AuthController;
use App\Models\Announcement;
use App\Models\Category;
use App\Models\Favorite;
use App\Models\Product;
use App\Models\Review;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class MarketplaceController extends Controller
{
    public function landing(): Response|RedirectResponse
    {
        if (auth()->check()) {
            return redirect()->route('marketplace.index');
        }

        $data = Cache::remember('landing_page_data_v3', 60, function () {
            return [
                'stats' => [
                    'departments' => 8,
                    'activeListings' => Product::where('status', 'available')->count(),
                    'verifiedStudents' => User::where('role', 'student')->where('is_verified', true)->count(),
                ],
                'categories' => Category::where('is_active', true)
                    ->orderBy('name')
                    ->get(['id', 'name', 'slug', 'icon'])
                    ->toArray(),
                'previewProducts' => Product::with('images')
                    ->where('status', 'available')
                    ->latest()
                    ->limit(4)
                    ->get(['id', 'title', 'slug', 'price', 'original_price', 'listing_type', 'item_condition'])
                    ->toArray(),
            ];
        });

        return Inertia::render('Landing', $data);
    }

    public function index(Request $request): Response
    {
        $user = $request->user();
        $rawType = (string) $request->query('type', '');
        if ($rawType === 'sale') {
            $rawType = 'sell';
        }

        $filters = [
            'q' => trim((string) $request->query('q', '')),
            'type' => $rawType,
            'category' => (string) $request->query('category', ''),
            'condition' => (string) $request->query('condition', ''),
            'department' => (string) $request->query('department', ''),
            'hall' => (string) $request->query('hall', ''),
            'min_rating' => (string) $request->query('min_rating', ''),
            'min_price' => $request->query('min_price', ''),
            'max_price' => $request->query('max_price', ''),
            'sort' => (string) $request->query('sort', 'newest'),
        ];

        $query = Product::with([
            'category:id,name,slug',
            'seller:id,full_name,department,hall_or_address,is_verified',
            'images' => fn ($q) => $q->orderBy('sort_order'),
        ])->where('status', 'available');

        $likeOp = DB::connection()->getDriverName() === 'pgsql' ? 'ilike' : 'like';

        if ($filters['q'] !== '') {
            $term = '%'.$filters['q'].'%';
            $query->where(function ($q) use ($term, $likeOp) {
                $q->where('title', $likeOp, $term)
                    ->orWhere('description', $likeOp, $term)
                    ->orWhere('meetup_location', $likeOp, $term);
            });
        }

        if (in_array($filters['type'], ['sell', 'exchange', 'giveaway', 'wanted'], true)) {
            $query->where('listing_type', $filters['type']);
        }

        if ($filters['category'] !== '') {
            $query->whereHas('category', fn ($q) => $q->where('slug', $filters['category']));
        }

        if (in_array($filters['condition'], ['new', 'like_new', 'good', 'fair', 'used'], true)) {
            $query->where('item_condition', $filters['condition']);
        }

        if ($filters['department'] !== '') {
            $query->whereHas('seller', fn ($q) => $q->where('department', $filters['department']));
        }

        if ($filters['hall'] !== '') {
            $hallTerm = '%'.$filters['hall'].'%';
            $query->where(function ($q) use ($hallTerm, $likeOp) {
                $q->where('meetup_location', $likeOp, $hallTerm)
                    ->orWhereHas('seller', fn ($sq) => $sq->where('hall_or_address', $likeOp, $hallTerm));
            });
        }

        if (is_numeric($filters['min_rating']) && (float) $filters['min_rating'] > 0) {
            $minRating = (float) $filters['min_rating'];
            $qualifiedSellers = Review::select('reviewee_id')
                ->groupBy('reviewee_id')
                ->havingRaw('AVG(rating) >= ?', [$minRating])
                ->pluck('reviewee_id');
            $query->whereIn('seller_id', $qualifiedSellers);
        }

        if (is_numeric($filters['min_price'])) {
            $query->where('price', '>=', (float) $filters['min_price']);
        }

        if (is_numeric($filters['max_price'])) {
            $query->where('price', '<=', (float) $filters['max_price']);
        }

        match ($filters['sort']) {
            'price_asc' => $query->orderBy('price', 'asc'),
            'price_desc' => $query->orderBy('price', 'desc'),
            'popular' => $query->orderBy('views_count', 'desc'),
            default => $query->orderByDesc('is_featured')->orderByRaw('COALESCE(bumped_at, created_at) DESC'),
        };

        $products = $query->paginate(12)->withQueryString();

        $favoriteIds = $user
            ? Favorite::where('user_id', $user->id)->pluck('product_id')->all()
            : [];

        $sellerIds = $products->getCollection()->pluck('seller_id')->unique()->values();
        $ratingsBySeller = Review::whereIn('reviewee_id', $sellerIds)
            ->select('reviewee_id', DB::raw('ROUND(AVG(rating), 1) as avg_rating'), DB::raw('COUNT(*) as review_count'))
            ->groupBy('reviewee_id')
            ->get()
            ->keyBy('reviewee_id');

        $products->getCollection()->transform(function (Product $p) use ($favoriteIds, $ratingsBySeller) {
            $p->setAttribute('is_favorited', in_array($p->id, $favoriteIds, true));
            $r = $ratingsBySeller->get($p->seller_id);
            $p->setAttribute('seller_rating', $r ? (float) $r->avg_rating : null);
            $p->setAttribute('seller_review_count', $r ? (int) $r->review_count : 0);
            return $p;
        });

        $typeCounts = Product::where('status', 'available')
            ->selectRaw('listing_type, COUNT(*) as total')
            ->groupBy('listing_type')
            ->pluck('total', 'listing_type');

        $featured = Product::with([
            'category:id,name,slug',
            'seller:id,full_name,department,is_verified',
            'images' => fn ($q) => $q->orderBy('sort_order'),
        ])
            ->where('status', 'available')
            ->orderByDesc('is_featured')
            ->orderByDesc('views_count')
            ->limit(4)
            ->get();

        $announcements = Announcement::where('is_active', true)->latest()->limit(2)->get(['id', 'title', 'message', 'type']);

        return Inertia::render('Marketplace/Index', [
            'products' => $products,
            'featured' => $featured,
            'announcements' => $announcements,
            'categories' => Category::where('is_active', true)->orderBy('name')->get(['id', 'name', 'slug', 'icon']),
            'departments' => AuthController::DEPARTMENTS,
            'halls' => ['Boral Hall', 'Bonolota Hall', 'Day Scholar', 'BAUET Central Library', 'BAUET Cafeteria', 'Academic Building Lobby'],
            'filters' => $filters,
            'typeCounts' => [
                'all' => (int) $typeCounts->sum(),
                'sell' => (int) ($typeCounts['sell'] ?? 0),
                'exchange' => (int) ($typeCounts['exchange'] ?? 0),
                'giveaway' => (int) ($typeCounts['giveaway'] ?? 0),
                'wanted' => (int) ($typeCounts['wanted'] ?? 0),
            ],
        ]);
    }

    public function suggestions(Request $request): JsonResponse
    {
        $q = trim((string) $request->query('q', ''));
        if (mb_strlen($q) < 2) {
            return response()->json(['items' => []]);
        }

        $likeOp = DB::connection()->getDriverName() === 'pgsql' ? 'ilike' : 'like';
        $term = '%'.$q.'%';
        $items = Product::with(['images' => fn ($img) => $img->orderBy('sort_order')->limit(1), 'category:id,name'])
            ->where('status', 'available')
            ->where(function ($query) use ($term, $likeOp) {
                $query->where('title', $likeOp, $term)
                    ->orWhere('description', $likeOp, $term)
                    ->orWhere('meetup_location', $likeOp, $term);
            })
            ->orderByDesc('views_count')
            ->limit(6)
            ->get(['id', 'title', 'slug', 'price', 'listing_type', 'category_id'])
            ->map(fn (Product $p) => [
                'id' => $p->id,
                'title' => $p->title,
                'slug' => $p->slug,
                'price' => $p->price,
                'listing_type' => $p->listing_type,
                'category' => $p->category?->name,
                'image' => $p->images->first()?->image_path,
            ]);

        return response()->json(['items' => $items]);
    }
}
