<?php

namespace App\Http\Middleware;

use App\Models\CartItem;
use App\Models\Category;
use App\Models\Message;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $user = $request->user();

        $counts = ['notifications' => 0, 'messages' => 0, 'cart' => 0];
        if ($user) {
            $counts = Cache::remember("nav_counts_u{$user->id}", 15, function () use ($user) {
                return [
                    'notifications' => Notification::where('user_id', $user->id)
                        ->where('is_read', false)
                        ->count(),
                    'messages' => Message::where('receiver_id', $user->id)
                        ->where('is_read', false)
                        ->count(),
                    'cart' => CartItem::where('user_id', $user->id)->count(),
                ];
            });
        }

        $navCategories = Cache::remember('nav_categories_active_v2', 3600, function () {
            return Category::where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'slug', 'icon'])
                ->toArray();
        });

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'full_name' => $user->full_name,
                    'email' => $user->email,
                    'student_id' => $user->student_id,
                    'department' => $user->department,
                    'batch' => $user->batch,
                    'phone' => $user->phone,
                    'hall_or_address' => $user->hall_or_address,
                    'avatar_path' => $user->avatar_path,
                    'role' => $user->role,
                    'is_verified' => (bool) $user->is_verified,
                    'status' => $user->status,
                ] : null,
            ],
            'counts' => $counts,
            'navCategories' => $navCategories,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'warning' => fn () => $request->session()->get('warning'),
                'info' => fn () => $request->session()->get('info'),
                'dev_verify_url' => fn () => $request->session()->get('dev_verify_url'),
            ],
        ];
    }
}
