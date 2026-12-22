import { Head, Link } from '@inertiajs/react';
import { Users, ShieldCheck, Ban, Package, Flag, CheckCircle2 } from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';

export default function AdminDashboard({ stats = {}, recentReports = [], recentLogs = [] }) {
    const cards = [
        { label: 'Total Students', value: stats.totalStudents ?? 0, Icon: Users, cls: 'bg-sky-50 text-sky-600' },
        { label: 'Verified BAUET', value: stats.verifiedStudents ?? 0, Icon: ShieldCheck, cls: 'bg-emerald-50 text-emerald-600' },
        { label: 'Suspended', value: stats.suspendedUsers ?? 0, Icon: Ban, cls: 'bg-rose-50 text-rose-600' },
        { label: 'Active Listings', value: stats.activeListings ?? 0, Icon: Package, cls: 'bg-indigo-50 text-indigo-600' },
        { label: 'Open Reports', value: stats.openReports ?? 0, Icon: Flag, cls: 'bg-amber-50 text-amber-600' },
        { label: 'Completed Deals', value: stats.completedTransactions ?? 0, Icon: CheckCircle2, cls: 'bg-teal-50 text-teal-600' },
    ];

    return (
        <AdminLayout title="Campus Moderation Overview">
            <Head title="Admin Dashboard" />
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
                {cards.map(({ label, value, Icon, cls }) => (
                    <div key={label} className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                        <div className={`inline-flex h-9 w-9 items-center justify-center rounded-xl mb-2.5 ${cls}`}>
                            <Icon className="w-4 h-4" />
                        </div>
                        <div className="text-2xl font-extrabold text-slate-900">{value}</div>
                        <div className="text-xs font-semibold text-slate-500">{label}</div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                        <h2 className="text-sm font-extrabold text-slate-900">Recent Reports</h2>
                        <Link href="/admin/reports" className="text-xs font-bold text-emerald-700 hover:underline">Manage All →</Link>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {recentReports.length === 0 ? (
                            <div className="p-6 text-center text-xs text-slate-500">No reports submitted.</div>
                        ) : (
                            recentReports.map((r) => (
                                <div key={r.id} className="p-4 flex items-center justify-between gap-3 text-xs">
                                    <div className="min-w-0">
                                        <div className="font-bold text-slate-900 truncate">{r.reason}</div>
                                        <div className="text-slate-500 truncate">
                                            Item: {r.reported_product?.title || 'User Report'} • By {r.reporter?.full_name}
                                        </div>
                                    </div>
                                    <span className="uppercase font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 shrink-0">{r.status}</span>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                        <h2 className="text-sm font-extrabold text-slate-900">Recent Activity Logs</h2>
                        <Link href="/admin/logs" className="text-xs font-bold text-emerald-700 hover:underline">View Logs →</Link>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {recentLogs.length === 0 ? (
                            <div className="p-6 text-center text-xs text-slate-500">No activity recorded yet.</div>
                        ) : (
                            recentLogs.map((l) => (
                                <div key={l.id} className="p-4 flex items-center justify-between gap-3 text-xs">
                                    <div className="min-w-0">
                                        <div className="font-bold text-slate-800">{l.action}</div>
                                        <div className="text-slate-500 truncate">{l.user?.full_name || 'System'} • {l.details}</div>
                                    </div>
                                    <span className="text-slate-400 shrink-0">{new Date(l.created_at).toLocaleTimeString()}</span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
