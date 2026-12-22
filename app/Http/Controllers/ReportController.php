<?php

namespace App\Http\Controllers;

use App\Models\Report;
use App\Services\AuditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'reported_product_id' => ['nullable', 'exists:products,id'],
            'reported_user_id' => ['nullable', 'exists:users,id'],
            'reason' => ['required', 'string', 'min:3', 'max:100'],
            'details' => ['required', 'string', 'min:5', 'max:2000'],
        ]);

        if (empty($validated['reported_product_id']) && empty($validated['reported_user_id'])) {
            return back()->with('error', 'Please specify a listing or user to report.');
        }

        $report = Report::create([
            'reporter_id' => $user->id,
            'reported_product_id' => $validated['reported_product_id'] ?? null,
            'reported_user_id' => $validated['reported_user_id'] ?? null,
            'reason' => trim($validated['reason']),
            'details' => trim($validated['details']),
            'status' => 'open',
        ]);

        AuditService::log('report_submitted', $user->id, 'Report', $report->id, $report->reason, $request);

        return back()->with('success', 'Report submitted. BAUET campus moderators will review it shortly.');
    }
}
