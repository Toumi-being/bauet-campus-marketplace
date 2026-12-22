import { Head, router } from '@inertiajs/react';
import { Bell, CheckCheck } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';

export default function NotificationsIndex({ notifications = [] }) {
    return (
        <AppLayout>
            <Head title="Notifications" />
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-extrabold text-slate-900">Notifications</h1>
                    {notifications.some((n) => !n.is_read) && (
                        <button
                            type="button"
                            onClick={() => router.post('/notifications/read-all')}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                        >
                            <CheckCheck className="w-4 h-4 text-emerald-600" /> Mark All Read
                        </button>
                    )}
                </div>

                {notifications.length === 0 ? (
                    <div className="rounded-3xl bg-white border border-slate-200 p-14 text-center">
                        <Bell className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                        <p className="text-sm text-slate-500">You're all caught up!</p>
                    </div>
                ) : (
                    <div className="rounded-3xl bg-white border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-sm">
                        {notifications.map((n) => (
                            <button
                                key={n.id}
                                type="button"
                                onClick={() => router.post(`/notifications/${n.id}/read`)}
                                className={`w-full text-left p-5 flex items-start justify-between gap-4 hover:bg-slate-50 transition ${
                                    !n.is_read ? 'bg-emerald-50/40' : ''
                                }`}
                            >
                                <div>
                                    <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                                        {!n.is_read && <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />}
                                        {n.title}
                                    </div>
                                    {n.body && <p className="text-xs text-slate-600 mt-1">{n.body}</p>}
                                </div>
                                <span className="text-[11px] font-medium text-slate-400 shrink-0">
                                    {new Date(n.created_at).toLocaleDateString()}
                                </span>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
