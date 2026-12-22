<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Auth\AuthController;
use App\Models\BuyRequest;
use App\Models\ExchangeRequest;
use App\Models\Product;
use App\Models\Review;
use App\Models\Transaction;
use App\Models\User;
use App\Services\AuditService;
use App\Services\UploadService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function dashboard(Request $request): Response
    {
        $user = $request->user();

        $myListings = Product::with(['category:id,name,slug', 'images'])
            ->where('seller_id', $user->id)
            ->latest()
            ->get();

        $pendingIncomingBuy = BuyRequest::whereHas('product', fn ($q) => $q->where('seller_id', $user->id))
            ->where('status', 'pending')
            ->count();

        $pendingIncomingExchange = ExchangeRequest::where('owner_id', $user->id)
            ->where('status', 'pending')
            ->count();

        $activeTransactions = Transaction::where(function ($q) use ($user) {
            $q->where('initiator_id', $user->id)->orWhere('counterparty_id', $user->id);
        })->where('status', 'in_progress')->count();

        $completedTransactions = Transaction::where(function ($q) use ($user) {
            $q->where('initiator_id', $user->id)->orWhere('counterparty_id', $user->id);
        })->where('status', 'completed')->count();

        $avgRating = round((float) Review::where('reviewee_id', $user->id)->avg('rating'), 1);
        $reviewCount = Review::where('reviewee_id', $user->id)->count();

        return Inertia::render('Profile/Dashboard', [
            'listings' => $myListings,
            'stats' => [
                'totalListings' => $myListings->count(),
                'availableListings' => $myListings->where('status', 'available')->count(),
                'pendingRequests' => $pendingIncomingBuy + $pendingIncomingExchange,
                'activeTransactions' => $activeTransactions,
                'completedTransactions' => $completedTransactions,
                'avgRating' => $avgRating,
                'reviewCount' => $reviewCount,
            ],
        ]);
    }

    public function edit(Request $request): Response
    {
        return Inertia::render('Profile/Edit', [
            'departments' => AuthController::DEPARTMENTS,
            'profile' => $request->user()->only([
                'full_name',
                'email',
                'student_id',
                'department',
                'batch',
                'phone',
                'hall_or_address',
                'bio',
                'avatar_path',
            ]),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'full_name' => ['required', 'string', 'min:3', 'max:120'],
            'department' => ['required', 'string', 'in:'.implode(',', AuthController::DEPARTMENTS)],
            'batch' => ['nullable', 'string', 'max:25'],
            'phone' => ['nullable', 'string', 'max:25'],
            'hall_or_address' => ['nullable', 'string', 'max:160'],
            'bio' => ['nullable', 'string', 'max:400'],
            'avatar' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $data = [
            'full_name' => trim($validated['full_name']),
            'department' => $validated['department'],
            'batch' => $validated['batch'] ?? null,
            'phone' => $validated['phone'] ?? null,
            'hall_or_address' => $validated['hall_or_address'] ?? null,
            'bio' => $validated['bio'] ?? null,
        ];

        if ($request->hasFile('avatar')) {
            $oldAvatar = $user->avatar_path;
            $data['avatar_path'] = UploadService::storeImage($request->file('avatar'), 'avatars');
            UploadService::deletePublicFile($oldAvatar);
        }

        $user->update($data);
        AuditService::log('profile_updated', $user->id, 'User', $user->id, 'Profile updated', $request);

        return back()->with('success', 'Your student profile has been updated.');
    }

    public function showPublic(User $user): Response
    {
        $listings = Product::with(['category:id,name,slug', 'images', 'seller:id,full_name,department'])
            ->where('seller_id', $user->id)
            ->where('status', 'available')
            ->latest()
            ->get();

        $reviews = Review::with('reviewer:id,full_name,department,avatar_path')
            ->where('reviewee_id', $user->id)
            ->latest()
            ->get();

        return Inertia::render('Profile/PublicProfile', [
            'student' => [
                'id' => $user->id,
                'full_name' => $user->full_name,
                'department' => $user->department,
                'batch' => $user->batch,
                'hall_or_address' => $user->hall_or_address,
                'bio' => $user->bio,
                'avatar_path' => $user->avatar_path,
                'is_verified' => (bool) $user->is_verified,
                'joined_at' => $user->created_at?->format('M Y'),
                'avg_rating' => round((float) $reviews->avg('rating'), 1),
                'review_count' => $reviews->count(),
            ],
            'listings' => $listings,
            'reviews' => $reviews,
        ]);
    }
}
