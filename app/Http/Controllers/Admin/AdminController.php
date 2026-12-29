<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Announcement;
use App\Models\Category;
use App\Models\Coupon;
use App\Models\Product;
use App\Models\Report;
use App\Models\Transaction;
use App\Models\User;
use App\Services\AuditService;
use App\Services\NotificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminController extends Controller
{
    public function dashboard(): Response
    {
        $categoryStats = Category::withCount('products')
            ->orderByDesc('products_count')
            ->get(['id', 'name'])
            ->map(fn ($c) => ['name' => $c->name, 'count' => (int) $c->products_count]);

        $typeStats = Product::selectRaw('listing_type, COUNT(*) as total')
            ->groupBy('listing_type')
            ->pluck('total', 'listing_type');

        $totalGmv = (float) Transaction::where('status', 'completed')->sum('agreed_amount');

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'totalStudents' => User::where('role', 'student')->count(),
                'verifiedStudents' => User::where('role', 'student')->where('is_verified', true)->count(),
                'suspendedUsers' => User::where('status', 'suspended')->count(),
                'activeListings' => Product::where('status', 'available')->count(),
                'openReports' => Report::whereIn('status', ['open', 'under_review'])->count(),
                'completedTransactions' => Transaction::where('status', 'completed')->count(),
                'totalGmv' => $totalGmv,
                'activeCoupons' => Coupon::where('is_active', true)->count(),
            ],
            'charts' => [
                'categories' => $categoryStats,
                'types' => [
                    ['label' => 'For Sale', 'count' => (int) ($typeStats['sell'] ?? 0), 'color' => '#FA5A39'],
                    ['label' => 'Swap', 'count' => (int) ($typeStats['exchange'] ?? 0), 'color' => '#6537EB'],
                    ['label' => 'Free', 'count' => (int) ($typeStats['giveaway'] ?? 0), 'color' => '#10B981'],
                    ['label' => 'Wanted', 'count' => (int) ($typeStats['wanted'] ?? 0), 'color' => '#0EA5E9'],
                ],
            ],
            'recentReports' => Report::with(['reporter:id,full_name', 'reportedProduct:id,title,status'])
                ->latest()
                ->limit(6)
                ->get(),
            'recentLogs' => ActivityLog::with('user:id,full_name,role')
                ->latest()
                ->limit(8)
                ->get(),
        ]);
    }

    public function users(): Response
    {
        return Inertia::render('Admin/Users', [
            'users' => User::where('role', 'student')
                ->withCount('products')
                ->latest()
                ->get(),
        ]);
    }

    public function exportUsers(): StreamedResponse
    {
        $users = User::where('role', 'student')->withCount('products')->latest()->get();

        return response()->streamDownload(function () use ($users) {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['ID', 'Full Name', 'Email', 'Student ID', 'Department', 'Batch', 'Hall/Address', 'Verified', 'Status', 'Listings', 'Joined']);
            foreach ($users as $u) {
                fputcsv($out, [
                    $u->id,
                    $u->full_name,
                    $u->email,
                    $u->student_id,
                    $u->department,
                    $u->batch,
                    $u->hall_or_address,
                    $u->is_verified ? 'Yes' : 'No',
                    $u->status,
                    $u->products_count,
                    $u->created_at?->toDateTimeString(),
                ]);
            }
            fclose($out);
        }, 'bauet-students-'.now()->format('Y-m-d').'.csv', ['Content-Type' => 'text/csv']);
    }

    public function exportTransactions(): StreamedResponse
    {
        $txs = Transaction::with(['initiator:id,full_name,department', 'counterparty:id,full_name,department'])
            ->latest()
            ->limit(500)
            ->get();

        return response()->streamDownload(function () use ($txs) {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['Code', 'Type', 'Buyer/Initiator', 'Seller/Partner', 'Amount (BDT)', 'Payment Method', 'Payment Status', 'Reference', 'Meetup Spot', 'Status', 'Created At']);
            foreach ($txs as $t) {
                fputcsv($out, [
                    $t->transaction_code,
                    $t->transaction_type,
                    $t->initiator?->full_name,
                    $t->counterparty?->full_name,
                    $t->agreed_amount,
                    $t->payment_method,
                    $t->payment_status,
                    $t->payment_reference,
                    $t->meetup_location,
                    $t->status,
                    $t->created_at?->toDateTimeString(),
                ]);
            }
            fclose($out);
        }, 'bauet-transactions-'.now()->format('Y-m-d').'.csv', ['Content-Type' => 'text/csv']);
    }

    public function toggleSuspend(Request $request, User $user): RedirectResponse
    {
        if ($user->isAdmin()) {
            abort(403, 'Cannot suspend an administrator account.');
        }

        if ($user->status === 'suspended') {
            $user->update(['status' => 'active', 'suspended_reason' => null]);
            AuditService::log('admin_unsuspended_user', $request->user()->id, 'User', $user->id, $user->email, $request);
            return back()->with('success', "{$user->full_name} has been reactivated.");
        }

        $reason = trim((string) $request->input('reason', 'Violation of BAUET Campus Marketplace rules.'));
        $user->update(['status' => 'suspended', 'suspended_reason' => $reason]);
        AuditService::log('admin_suspended_user', $request->user()->id, 'User', $user->id, $reason, $request);

        return back()->with('warning', "{$user->full_name} has been suspended.");
    }

    public function categories(): Response
    {
        return Inertia::render('Admin/Categories', [
            'categories' => Category::withCount('products')->orderBy('name')->get(),
        ]);
    }

    public function storeCategory(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:80', 'unique:categories,name'],
            'description' => ['nullable', 'string', 'max:255'],
        ]);

        $cat = Category::create([
            'name' => trim($validated['name']),
            'slug' => Str::slug($validated['name']),
            'icon' => 'Package',
            'description' => $validated['description'] ?? null,
            'is_active' => true,
        ]);

        AuditService::log('admin_created_category', $request->user()->id, 'Category', $cat->id, $cat->name, $request);

        return back()->with('success', "Category \"{$cat->name}\" added.");
    }

    public function toggleCategory(Request $request, Category $category): RedirectResponse
    {
        $category->update(['is_active' => ! $category->is_active]);
        AuditService::log('admin_toggled_category', $request->user()->id, 'Category', $category->id, $category->name, $request);

        return back()->with('info', "Category \"{$category->name}\" status updated.");
    }

    public function announcements(): Response
    {
        return Inertia::render('Admin/Announcements', [
            'announcements' => Announcement::with('creator:id,full_name')->latest()->get(),
            'coupons' => Coupon::latest()->get(),
        ]);
    }

    public function storeAnnouncement(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'min:3', 'max:140'],
            'message' => ['required', 'string', 'min:5', 'max:1000'],
            'type' => ['required', 'in:info,promo,warning'],
        ]);

        $ann = Announcement::create([
            'title' => trim($validated['title']),
            'message' => trim($validated['message']),
            'type' => $validated['type'],
            'is_active' => true,
            'created_by' => $request->user()->id,
        ]);

        AuditService::log('admin_created_announcement', $request->user()->id, 'Announcement', $ann->id, $ann->title, $request);

        return back()->with('success', 'Campus announcement published!');
    }

    public function toggleAnnouncement(Request $request, Announcement $announcement): RedirectResponse
    {
        $announcement->update(['is_active' => ! $announcement->is_active]);
        return back()->with('info', 'Announcement visibility updated.');
    }

    public function storeCoupon(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'min:3', 'max:40', 'unique:coupons,code'],
            'description' => ['nullable', 'string', 'max:200'],
            'discount_type' => ['required', 'in:percent,fixed'],
            'discount_value' => ['required', 'numeric', 'min:1'],
            'min_order' => ['nullable', 'numeric', 'min:0'],
        ]);

        $coupon = Coupon::create([
            'code' => strtoupper(trim($validated['code'])),
            'description' => $validated['description'] ?? null,
            'discount_type' => $validated['discount_type'],
            'discount_value' => $validated['discount_value'],
            'min_order' => $validated['min_order'] ?? 0,
            'is_active' => true,
        ]);

        AuditService::log('admin_created_coupon', $request->user()->id, 'Coupon', $coupon->id, $coupon->code, $request);

        return back()->with('success', "Promo code {$coupon->code} created!");
    }

    public function toggleCoupon(Request $request, Coupon $coupon): RedirectResponse
    {
        $coupon->update(['is_active' => ! $coupon->is_active]);
        return back()->with('info', "Coupon {$coupon->code} status updated.");
    }

    public function reports(): Response
    {
        return Inertia::render('Admin/Reports', [
            'reports' => Report::with([
                'reporter:id,full_name,email',
                'reportedUser:id,full_name,email,status',
                'reportedProduct:id,title,slug,status',
                'resolver:id,full_name',
            ])->latest()->get(),
        ]);
    }

    public function resolveReport(Request $request, Report $report): RedirectResponse
    {
        $validated = $request->validate([
            'action' => ['required', 'in:dismiss,remove_listing,suspend_user'],
            'admin_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        DB::transaction(function () use ($request, $report, $validated) {
            if ($validated['action'] === 'remove_listing' && $report->reportedProduct) {
                $report->reportedProduct->update(['status' => 'removed']);
                NotificationService::send(
                    $report->reportedProduct->seller_id,
                    'listing_removed',
                    'Listing Removed by Campus Moderation',
                    "Your listing \"{$report->reportedProduct->title}\" was removed after a report review.",
                    '/dashboard'
                );
            }

            if ($validated['action'] === 'suspend_user' && $report->reportedUser && ! $report->reportedUser->isAdmin()) {
                $report->reportedUser->update([
                    'status' => 'suspended',
                    'suspended_reason' => $validated['admin_notes'] ?: $report->reason,
                ]);
            }

            $report->update([
                'status' => $validated['action'] === 'dismiss' ? 'dismissed' : 'resolved',
                'admin_notes' => $validated['admin_notes'] ?? null,
                'resolved_by' => $request->user()->id,
            ]);
        });

        AuditService::log('admin_resolved_report', $request->user()->id, 'Report', $report->id, $validated['action'], $request);

        return back()->with('success', 'Report moderation action completed.');
    }

    public function transactions(): Response
    {
        return Inertia::render('Admin/Transactions', [
            'transactions' => Transaction::with([
                'initiator:id,full_name,department',
                'counterparty:id,full_name,department',
                'items.product:id,title',
            ])->latest()->limit(100)->get(),
        ]);
    }

    public function logs(): Response
    {
        return Inertia::render('Admin/Logs', [
            'logs' => ActivityLog::with('user:id,full_name,email,role')
                ->latest()
                ->limit(100)
                ->get(),
        ]);
    }
}
