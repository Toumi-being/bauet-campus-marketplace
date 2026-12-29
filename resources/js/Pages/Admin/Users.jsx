import { Head, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

export default function AdminUsers({ users = [] }) {
    const toggle = (user) => {
        if (user.status === 'active') {
            const reason = window.prompt(`Reason for suspending ${user.full_name}:`, 'Violation of BAUET marketplace policy');
            if (reason === null) return;
            router.post(`/admin/users/${user.id}/toggle-suspend`, { reason }, { preserveScroll: true });
        } else {
            router.post(`/admin/users/${user.id}/toggle-suspend`, {}, { preserveScroll: true });
        }
    };

    return (
        <AdminLayout title="Manage BAUET Students">
            <Head title="Admin — Students" />
            <div className="mb-4 flex justify-end">
                <a
                    href="/admin/export/users"
                    className="btn-unx-purple px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5"
                >
                    Export Students CSV
                </a>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                        <tr>
                            <th className="px-5 py-3.5">Student</th>
                            <th className="px-5 py-3.5">ID / Dept</th>
                            <th className="px-5 py-3.5">Verified</th>
                            <th className="px-5 py-3.5">Listings</th>
                            <th className="px-5 py-3.5">Status</th>
                            <th className="px-5 py-3.5 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {users.map((u) => (
                            <tr key={u.id} className="hover:bg-slate-50/70">
                                <td className="px-5 py-3.5">
                                    <div className="font-bold text-slate-900">{u.full_name}</div>
                                    <div className="text-xs text-slate-500">{u.email}</div>
                                </td>
                                <td className="px-5 py-3.5 text-xs text-slate-600">{u.student_id} • {u.department}</td>
                                <td className="px-5 py-3.5">
                                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${u.is_verified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                                        {u.is_verified ? 'Verified' : 'Pending'}
                                    </span>
                                </td>
                                <td className="px-5 py-3.5 text-xs font-bold text-slate-700">{u.products_count}</td>
                                <td className="px-5 py-3.5">
                                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${u.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'}`}>
                                        {u.status}
                                    </span>
                                </td>
                                <td className="px-5 py-3.5 text-right">
                                    <button
                                        type="button"
                                        onClick={() => toggle(u)}
                                        className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                                            u.status === 'active'
                                                ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                                                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                        }`}
                                    >
                                        {u.status === 'active' ? 'Suspend' : 'Reactivate'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}
