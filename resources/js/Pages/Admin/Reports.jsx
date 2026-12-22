import { Head, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

export default function AdminReports({ reports = [] }) {
    const resolve = (reportId, action) => {
        const admin_notes = window.prompt('Optional moderator note:', '') ?? '';
        router.post(`/admin/reports/${reportId}/resolve`, { action, admin_notes }, { preserveScroll: true });
    };

    return (
        <AdminLayout title="Reports & Moderation">
            <Head title="Admin — Reports" />
            <div className="space-y-4">
                {reports.length === 0 ? (
                    <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
                        No reports filed by students.
                    </div>
                ) : (
                    reports.map((r) => (
                        <div key={r.id} className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-extrabold text-sm text-slate-900">{r.reason}</span>
                                        <span className="uppercase text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700">{r.status}</span>
                                    </div>
                                    <div className="text-xs text-slate-500 mt-1">
                                        Reported by <strong>{r.reporter?.full_name}</strong>
                                        {r.reported_product && <> • Listing: <strong>{r.reported_product.title}</strong> ({r.reported_product.status})</>}
                                        {r.reported_user && <> • Seller: <strong>{r.reported_user.full_name}</strong></>}
                                    </div>
                                    <p className="mt-2 text-sm text-slate-700">{r.details}</p>
                                </div>

                                {['open', 'under_review'].includes(r.status) && (
                                    <div className="flex flex-wrap gap-2 shrink-0">
                                        {r.reported_product && (
                                            <button type="button" onClick={() => resolve(r.id, 'remove_listing')} className="rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700">
                                                Remove Listing
                                            </button>
                                        )}
                                        {r.reported_user && (
                                            <button type="button" onClick={() => resolve(r.id, 'suspend_user')} className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700">
                                                Suspend Account
                                            </button>
                                        )}
                                        <button type="button" onClick={() => resolve(r.id, 'dismiss')} className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50">
                                            Dismiss
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </AdminLayout>
    );
}
