<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Category;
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

class AdminController extends Controller
{
    public function dashboard(): Response
    {
        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'totalStudents' => User::where('role', 'student')->count(),
                'verifiedStudents' => User::where('role', 'student')->where('is_verified', true)->count(),
                'suspendedUsers' => User::where('status', 'suspended')->count(),
                'activeListings' => Product::where('status', 'available')->count(),
                'openReports' => Report::whereIn('status', ['open', 'under_review'])->count(),
                'completedTransactions' => Transaction::where('status', 'completed')->count(),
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
                ->limit(150)
                ->get(),
        ]);
    }
}
