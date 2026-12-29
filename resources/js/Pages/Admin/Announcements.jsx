import { Head, router, useForm } from '@inertiajs/react';
import { Megaphone, Tag, Plus } from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';

export default function AdminAnnouncements({ announcements = [], coupons = [] }) {
    const annForm = useForm({ title: '', message: '', type: 'promo' });
    const couponForm = useForm({
        code: '',
        description: '',
        discount_type: 'percent',
        discount_value: 10,
        min_order: 200,
    });

    const submitAnn = (e) => {
        e.preventDefault();
        annForm.post('/admin/announcements', { onSuccess: () => annForm.reset() });
    };

    const submitCoupon = (e) => {
        e.preventDefault();
        couponForm.post('/admin/coupons', { onSuccess: () => couponForm.reset('code', 'description') });
    };

    return (
        <AdminLayout title="Campus Announcements & Promo Codes">
            <Head title="Admin — Banners & Promos" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Announcements */}
                <div className="space-y-4">
                    <form onSubmit={submitAnn} className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
                        <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                            <Megaphone className="w-4 h-4 text-[#6537EB]" /> Publish Campus Banner
                        </h2>
                        <input
                            type="text"
                            value={annForm.data.title}
                            onChange={(e) => annForm.setData('title', e.target.value)}
                            placeholder="Banner title (e.g. Exam Week Book Exchange)"
                            required
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                        />
                        <textarea
                            rows={2}
                            value={annForm.data.message}
                            onChange={(e) => annForm.setData('message', e.target.value)}
                            placeholder="Announcement message shown on top of the marketplace..."
                            required
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                        />
                        <div className="flex items-center gap-2">
                            <select
                                value={annForm.data.type}
                                onChange={(e) => annForm.setData('type', e.target.value)}
                                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold"
                            >
                                <option value="promo">Promo Banner</option>
                                <option value="info">Campus Info</option>
                                <option value="warning">Safety Alert</option>
                            </select>
                            <button type="submit" disabled={annForm.processing} className="btn-unx-purple px-4 py-2 text-xs font-bold inline-flex items-center gap-1">
                                <Plus className="w-3.5 h-3.5" /> Publish
                            </button>
                        </div>
                    </form>

                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm divide-y divide-slate-100">
                        {announcements.map((a) => (
                            <div key={a.id} className="p-4 flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <div className="text-sm font-bold text-slate-900">{a.title}</div>
                                    <div className="text-xs text-slate-500">{a.message}</div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => router.post(`/admin/announcements/${a.id}/toggle`, {}, { preserveScroll: true })}
                                    className={`rounded-full px-3 py-1 text-xs font-bold shrink-0 ${
                                        a.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
                                    }`}
                                >
                                    {a.is_active ? 'Active' : 'Hidden'}
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Coupons */}
                <div className="space-y-4">
                    <form onSubmit={submitCoupon} className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
                        <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                            <Tag className="w-4 h-4 text-[#FA5A39]" /> Create Promo / Voucher Code
                        </h2>
                        <div className="grid grid-cols-2 gap-2.5">
                            <input
                                type="text"
                                value={couponForm.data.code}
                                onChange={(e) => couponForm.setData('code', e.target.value.toUpperCase())}
                                placeholder="CODE (e.g. EID20)"
                                required
                                className="rounded-xl border border-slate-200 px-3 py-2 text-sm uppercase font-bold"
                            />
                            <select
                                value={couponForm.data.discount_type}
                                onChange={(e) => couponForm.setData('discount_type', e.target.value)}
                                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold"
                            >
                                <option value="percent">Percent (%)</option>
                                <option value="fixed">Fixed Amount (৳)</option>
                            </select>
                            <input
                                type="number"
                                min="1"
                                value={couponForm.data.discount_value}
                                onChange={(e) => couponForm.setData('discount_value', e.target.value)}
                                placeholder="Discount value"
                                required
                                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                            />
                            <input
                                type="number"
                                min="0"
                                value={couponForm.data.min_order}
                                onChange={(e) => couponForm.setData('min_order', e.target.value)}
                                placeholder="Min order ৳"
                                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                            />
                        </div>
                        <input
                            type="text"
                            value={couponForm.data.description}
                            onChange={(e) => couponForm.setData('description', e.target.value)}
                            placeholder="Short description..."
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                        />
                        <button type="submit" disabled={couponForm.processing} className="btn-unx-primary px-4 py-2 text-xs font-bold inline-flex items-center gap-1">
                            <Plus className="w-3.5 h-3.5" /> Create Promo Code
                        </button>
                    </form>

                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm divide-y divide-slate-100">
                        {coupons.map((c) => (
                            <div key={c.id} className="p-4 flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <div className="text-sm font-mono font-extrabold text-[#6537EB]">
                                        {c.code} — {c.discount_type === 'percent' ? `${Number(c.discount_value)}% OFF` : `৳${Number(c.discount_value)} OFF`}
                                    </div>
                                    <div className="text-xs text-slate-500">
                                        {c.description || 'Campus voucher'} • Min ৳{Number(c.min_order)} • Used {c.used_count}x
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => router.post(`/admin/coupons/${c.id}/toggle`, {}, { preserveScroll: true })}
                                    className={`rounded-full px-3 py-1 text-xs font-bold shrink-0 ${
                                        c.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
                                    }`}
                                >
                                    {c.is_active ? 'Active' : 'Disabled'}
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
