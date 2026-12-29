import { Head } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

export default function AdminTransactions({ transactions = [] }) {
    return (
        <AdminLayout title="Campus Transaction Monitor">
            <Head title="Admin — Transactions" />
            <div className="mb-4 flex justify-end">
                <a
                    href="/admin/export/transactions"
                    className="btn-unx-purple px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5"
                >
                    Export Transactions CSV
                </a>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                        <tr>
                            <th className="px-5 py-3.5">Code</th>
                            <th className="px-5 py-3.5">Type</th>
                            <th className="px-5 py-3.5">Students</th>
                            <th className="px-5 py-3.5">Items</th>
                            <th className="px-5 py-3.5">Amount</th>
                            <th className="px-5 py-3.5">Payment</th>
                            <th className="px-5 py-3.5">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                        {transactions.map((tx) => (
                            <tr key={tx.id}>
                                <td className="px-5 py-3.5 font-mono font-bold text-slate-800">{tx.transaction_code}</td>
                                <td className="px-5 py-3.5 uppercase font-bold text-indigo-700">{tx.transaction_type}</td>
                                <td className="px-5 py-3.5">{tx.initiator?.full_name} ↔ {tx.counterparty?.full_name}</td>
                                <td className="px-5 py-3.5">{tx.items?.map((i) => i.product?.title).join(' / ')}</td>
                                <td className="px-5 py-3.5 font-bold text-[#FA5A39]">৳{Number(tx.agreed_amount).toLocaleString()}</td>
                                <td className="px-5 py-3.5">
                                    <div className="uppercase font-bold text-[#6537EB]">{tx.payment_method || 'cash'}</div>
                                    <div className="text-[11px] text-slate-500">
                                        {tx.payment_status === 'paid' ? 'Paid ✓' : 'Unpaid'}
                                        {tx.payment_reference ? ` • ${tx.payment_reference}` : ''}
                                    </div>
                                </td>
                                <td className="px-5 py-3.5 uppercase font-bold text-emerald-700">{tx.status}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}
