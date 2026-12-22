import { Head } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

export default function AdminLogs({ logs = [] }) {
    return (
        <AdminLayout title="Security & Activity Logs">
            <Head title="Admin — Activity Logs" />
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-x-auto">
                <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 uppercase text-slate-500">
                        <tr>
                            <th className="px-5 py-3.5">Timestamp</th>
                            <th className="px-5 py-3.5">User</th>
                            <th className="px-5 py-3.5">Action</th>
                            <th className="px-5 py-3.5">Details</th>
                            <th className="px-5 py-3.5">IP</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {logs.map((l) => (
                            <tr key={l.id}>
                                <td className="px-5 py-3 text-slate-500 whitespace-nowrap">{new Date(l.created_at).toLocaleString()}</td>
                                <td className="px-5 py-3 font-bold text-slate-800">{l.user?.full_name || 'System'}</td>
                                <td className="px-5 py-3 font-mono text-emerald-700 font-bold">{l.action}</td>
                                <td className="px-5 py-3 text-slate-600">{l.details}</td>
                                <td className="px-5 py-3 text-slate-400">{l.ip_address}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}
