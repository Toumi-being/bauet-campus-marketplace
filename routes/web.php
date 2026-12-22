<?php

use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\FavoriteController;
use App\Http\Controllers\MarketplaceController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\RequestController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\TransactionController;
use Illuminate\Support\Facades\Route;

// Root opens directly into the App Marketplace when signed in, or shows the App Onboarding / Landing screen for guests
Route::get('/', function () {
    if (auth()->check()) {
        return redirect()->route('marketplace.index');
    }

    return \Inertia\Inertia::render('Landing', [
        'stats' => [
            'departments' => 8,
            'activeListings' => \App\Models\Product::where('status', 'available')->count(),
            'verifiedStudents' => \App\Models\User::where('role', 'student')->where('is_verified', true)->count(),
        ],
        'categories' => \App\Models\Category::where('is_active', true)->orderBy('name')->get(['id', 'name', 'slug', 'icon']),
        'previewProducts' => \App\Models\Product::with('images')
            ->where('status', 'available')
            ->latest()
            ->limit(4)
            ->get(['id', 'title', 'slug', 'price', 'listing_type', 'item_condition']),
    ]);
})->name('home');

// Guest Authentication Routes
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:15,1');
    Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
});

// Email Verification & Logout (Authenticated)
Route::get('/verify-email/{token}', [AuthController::class, 'verifyEmail'])->name('verification.verify');

Route::middleware('auth')->group(function () {
    Route::get('/verify-notice', [AuthController::class, 'showVerifyNotice'])->name('verification.notice');
    Route::post('/verify-email/resend', [AuthController::class, 'resendVerification'])
        ->middleware('throttle:5,1')
        ->name('verification.resend');
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
});

// Verified BAUET Student Marketplace Routes
Route::middleware(['auth', 'verified.student'])->group(function () {
    Route::get('/marketplace', [MarketplaceController::class, 'index'])->name('marketplace.index');

    // Profile & Dashboard
    Route::get('/dashboard', [ProfileController::class, 'dashboard'])->name('dashboard');
    Route::get('/profile/edit', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::post('/profile/edit', [ProfileController::class, 'update'])->name('profile.update');
    Route::get('/students/{user}', [ProfileController::class, 'showPublic'])->name('students.show');

    // Products CRUD & Images
    Route::get('/products/create', [ProductController::class, 'create'])->name('products.create');
    Route::post('/products', [ProductController::class, 'store'])->name('products.store');
    Route::get('/products/{product}/edit', [ProductController::class, 'edit'])->name('products.edit');
    Route::post('/products/{product}', [ProductController::class, 'update'])->name('products.update');
    Route::delete('/products/{product}', [ProductController::class, 'destroy'])->name('products.destroy');
    Route::delete('/products/{product}/images/{image}', [ProductController::class, 'destroyImage'])->name('products.images.destroy');
    Route::get('/products/{slug}', [ProductController::class, 'show'])->name('products.show');

    // Wishlist / Favorites
    Route::get('/favorites', [FavoriteController::class, 'index'])->name('favorites.index');
    Route::post('/favorites/{product}/toggle', [FavoriteController::class, 'toggle'])->name('favorites.toggle');

    // Buy & Exchange Requests
    Route::get('/requests', [RequestController::class, 'index'])->name('requests.index');
    Route::post('/products/{product}/buy-request', [RequestController::class, 'storeBuy'])->middleware('throttle:20,1');
    Route::post('/buy-requests/{buyRequest}/accept', [RequestController::class, 'acceptBuy']);
    Route::post('/buy-requests/{buyRequest}/reject', [RequestController::class, 'rejectBuy']);
    Route::post('/buy-requests/{buyRequest}/cancel', [RequestController::class, 'cancelBuy']);

    Route::post('/products/{product}/exchange-request', [RequestController::class, 'storeExchange'])->middleware('throttle:20,1');
    Route::post('/exchange-requests/{exchangeRequest}/accept', [RequestController::class, 'acceptExchange']);
    Route::post('/exchange-requests/{exchangeRequest}/reject', [RequestController::class, 'rejectExchange']);
    Route::post('/exchange-requests/{exchangeRequest}/cancel', [RequestController::class, 'cancelExchange']);

    // Offline & Digital Gateway Campus Transactions & Reviews
    Route::get('/transactions', [TransactionController::class, 'index'])->name('transactions.index');
    Route::post('/transactions/{transaction}/pay', [PaymentController::class, 'pay'])->middleware('throttle:20,1');
    Route::post('/transactions/{transaction}/confirm', [TransactionController::class, 'confirm']);
    Route::post('/transactions/{transaction}/cancel', [TransactionController::class, 'cancel']);
    Route::post('/transactions/{transaction}/review', [ReviewController::class, 'store']);

    // Messaging & Notifications
    Route::get('/messages', [MessageController::class, 'index'])->name('messages.index');
    Route::post('/messages', [MessageController::class, 'store'])->middleware('throttle:40,1');

    Route::get('/notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::post('/notifications/{notification}/read', [NotificationController::class, 'markRead']);
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllRead']);

    // Reports
    Route::post('/reports', [ReportController::class, 'store'])->middleware('throttle:10,1');
});

// Admin Panel Routes
Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [AdminController::class, 'dashboard'])->name('dashboard');
    Route::get('/users', [AdminController::class, 'users'])->name('users');
    Route::post('/users/{user}/toggle-suspend', [AdminController::class, 'toggleSuspend']);
    Route::get('/categories', [AdminController::class, 'categories'])->name('categories');
    Route::post('/categories', [AdminController::class, 'storeCategory']);
    Route::post('/categories/{category}/toggle', [AdminController::class, 'toggleCategory']);
    Route::get('/reports', [AdminController::class, 'reports'])->name('reports');
    Route::post('/reports/{report}/resolve', [AdminController::class, 'resolveReport']);
    Route::get('/transactions', [AdminController::class, 'transactions'])->name('transactions');
    Route::get('/logs', [AdminController::class, 'logs'])->name('logs');
});
