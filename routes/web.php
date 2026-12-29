<?php

use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\FavoriteController;
use App\Http\Controllers\MarketplaceController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\RequestController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\SupportController;
use App\Http\Controllers\TransactionController;
use Illuminate\Support\Facades\Route;

// Persistent media serving & demo image fallback (prevents broken images on ephemeral hosts)
Route::get('/media/{uuid}', [MediaController::class, 'show'])->name('media.show');
Route::get('/storage/uploads/products/{filename}', [MediaController::class, 'fallbackDemo']);

// Root opens directly into the App Marketplace when signed in, or shows the App Onboarding / Landing screen for guests
Route::get('/', [MarketplaceController::class, 'landing'])->name('home');

// Public Marketplace Browsing, Search Suggestions, Student Profiles & Support Pages (Guest-Friendly!)
Route::get('/marketplace', [MarketplaceController::class, 'index'])->name('marketplace.index');
Route::get('/api/search-suggestions', [MarketplaceController::class, 'suggestions'])->name('search.suggestions');
Route::get('/students/{user}', [ProfileController::class, 'showPublic'])->name('students.show');
Route::get('/help', [SupportController::class, 'help'])->name('support.help');
Route::get('/faq', [SupportController::class, 'faq'])->name('support.faq');
Route::get('/safety', [SupportController::class, 'safety'])->name('support.safety');
Route::get('/about', [SupportController::class, 'about'])->name('support.about');
Route::get('/contact', [SupportController::class, 'help'])->name('support.contact');

// Guest Authentication & Password Reset Routes
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:15,1');
    Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');

    Route::get('/forgot-password', [AuthController::class, 'showForgotPassword'])->name('password.request');
    Route::post('/forgot-password', [AuthController::class, 'sendResetLink'])->middleware('throttle:10,1')->name('password.email');
    Route::get('/reset-password/{token}', [AuthController::class, 'showResetPassword'])->name('password.reset');
    Route::post('/reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:10,1')->name('password.update');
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

// Verified BAUET Student Marketplace Action Routes
Route::middleware(['auth', 'verified.student'])->group(function () {
    // Profile & Dashboard
    Route::get('/dashboard', [ProfileController::class, 'dashboard'])->name('dashboard');
    Route::get('/profile/edit', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::post('/profile/edit', [ProfileController::class, 'update'])->name('profile.update');

    // Products CRUD, Images, Q&A & Seller Quick Tools (defined BEFORE /products/{slug})
    Route::get('/products/create', [ProductController::class, 'create'])->name('products.create');
    Route::post('/products', [ProductController::class, 'store'])->name('products.store');
    Route::get('/products/{product}/edit', [ProductController::class, 'edit'])->name('products.edit');
    Route::post('/products/{product}', [ProductController::class, 'update'])->name('products.update');
    Route::delete('/products/{product}', [ProductController::class, 'destroy'])->name('products.destroy');
    Route::delete('/products/{product}/images/{image}', [ProductController::class, 'destroyImage'])->name('products.images.destroy');
    Route::post('/products/{product}/mark-sold', [ProductController::class, 'markSold'])->name('products.mark-sold');
    Route::post('/products/{product}/relist', [ProductController::class, 'relist'])->name('products.relist');
    Route::post('/products/{product}/bump', [ProductController::class, 'bump'])->name('products.bump');
    Route::post('/products/{product}/questions', [ProductController::class, 'storeQuestion'])->middleware('throttle:20,1')->name('products.questions.store');
    Route::post('/questions/{question}/answer', [ProductController::class, 'answerQuestion'])->middleware('throttle:20,1')->name('questions.answer');

    // Multi-Item Campus Cart & Promo Coupons
    Route::get('/cart', [CartController::class, 'index'])->name('cart.index');
    Route::post('/cart/{product}/add', [CartController::class, 'add'])->name('cart.add');
    Route::delete('/cart/{product}', [CartController::class, 'remove'])->name('cart.remove');
    Route::post('/cart/validate-coupon', [CartController::class, 'validateCoupon'])->name('cart.coupon');
    Route::post('/cart/checkout', [CartController::class, 'checkout'])->middleware('throttle:15,1')->name('cart.checkout');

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

// Public Product Detail Page (MUST come after /products/create)
Route::get('/products/{slug}', [ProductController::class, 'show'])->name('products.show');

// Admin Panel Routes
Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [AdminController::class, 'dashboard'])->name('dashboard');
    Route::get('/users', [AdminController::class, 'users'])->name('users');
    Route::get('/export/users', [AdminController::class, 'exportUsers'])->name('export.users');
    Route::get('/export/transactions', [AdminController::class, 'exportTransactions'])->name('export.transactions');
    Route::post('/users/{user}/toggle-suspend', [AdminController::class, 'toggleSuspend']);
    Route::get('/categories', [AdminController::class, 'categories'])->name('categories');
    Route::post('/categories', [AdminController::class, 'storeCategory']);
    Route::post('/categories/{category}/toggle', [AdminController::class, 'toggleCategory']);
    Route::get('/announcements', [AdminController::class, 'announcements'])->name('announcements');
    Route::post('/announcements', [AdminController::class, 'storeAnnouncement']);
    Route::post('/announcements/{announcement}/toggle', [AdminController::class, 'toggleAnnouncement']);
    Route::post('/coupons', [AdminController::class, 'storeCoupon']);
    Route::post('/coupons/{coupon}/toggle', [AdminController::class, 'toggleCoupon']);
    Route::get('/reports', [AdminController::class, 'reports'])->name('reports');
    Route::post('/reports/{report}/resolve', [AdminController::class, 'resolveReport']);
    Route::get('/transactions', [AdminController::class, 'transactions'])->name('transactions');
    Route::get('/logs', [AdminController::class, 'logs'])->name('logs');
});
