<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Favorite;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use Inertia\Response;

class MarketplaceController extends Controller
{
    public function landing(): Response|RedirectResponse
    {
        if (auth()->check()) {
            return redirect()->route('marketplace.index');
        }

        $data = Cache::remember('landing_page_data_v2', 60, function () {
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
                    ->get(['id', 'title', 'slug', 'price', 'listing_type', 'item_condition'])
                    ->toArray(),
            ];
        });

        return Inertia::render('Landing', $data);
    }
    public function index(Request $request): Response
    {
        $user = $request->user();
        $filters = [
            'q' => trim((string) $request->query('q', '')),
            'type' => (string) $request->query('type', ''),
            'category' => (string) $request->query('category', ''),
            'condition' => (string) $request->query('condition', ''),
            'min_price' => $request->query('min_price', ''),
            'max_price' => $request->query('max_price', ''),
            'sort' => (string) $request->query('sort', 'newest'),
        ];

        $query = Product::with([
            'category:id,name,slug',
            'seller:id,full_name,department,is_verified',
            'images' => fn ($q) => $q->orderBy('sort_order'),
        ])->where('status', 'available');

        if ($filters['q'] !== '') {
            $term = '%'.$filters['q'].'%';
            $query->where(function ($q) use ($term) {
                $q->where('title', 'like', $term)
                    ->orWhere('description', 'like', $term)
                    ->orWhere('meetup_location', 'like', $term);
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
            default => $query->latest(),
        };

        $products = $query->paginate(12)->withQueryString();

        $favoriteIds = Favorite::where('user_id', $user->id)->pluck('product_id')->all();
        $products->getCollection()->transform(function (Product $p) use ($favoriteIds) {
            $p->setAttribute('is_favorited', in_array($p->id, $favoriteIds, true));
            return $p;
        });

        $typeCounts = Product::where('status', 'available')
            ->selectRaw('listing_type, COUNT(*) as total')
            ->groupBy('listing_type')
            ->pluck('total', 'listing_type');

        return Inertia::render('Marketplace/Index', [
            'products' => $products,
            'categories' => Category::where('is_active', true)->orderBy('name')->get(['id', 'name', 'slug', 'icon']),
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
}
