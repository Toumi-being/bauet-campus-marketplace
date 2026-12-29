import { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ShoppingCart,
    Trash2,
    Tag,
    CheckCircle2,
    MapPin,
    ArrowRight,
    Sparkles,
    X,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';

export default function CartIndex({ items = [], coupons = [], campusSpots = [] }) {
    const [couponInput, setCouponInput] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [couponError, setCouponError] = useState('');
    const [checkingCoupon, setCheckingCoupon] = useState(false);

    const subtotal = items.reduce(
        (sum, item) => sum + (item.product?.listing_type === 'giveaway' ? 0 : Number(item.product?.price || 0)),
        0
    );
    const discount = appliedCoupon ? Number(appliedCoupon.discount || 0) : 0;
    const total = Math.max(0, subtotal - discount);

    const checkoutForm = useForm({
        proposed_meetup: campusSpots[0] || 'BAUET Central Library',
        payment_method: 'bkash',
        coupon_code: '',
        note: '',
    });

    const applyCoupon = async (codeOverride) => {
        const code = (codeOverride ?? couponInput).trim().toUpperCase();
        if (!code) return;
        setCheckingCoupon(true);
        setCouponError('');
        try {
            const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
            const res = await fetch('/cart/validate-coupon', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrf,
                    Accept: 'application/json',
                },
                body: JSON.stringify({ code, subtotal }),
            });
            const data = await res.json();
            if (!res.ok || !data.valid) {
                setAppliedCoupon(null);
                checkoutForm.setData('coupon_code', '');
                setCouponError(data.message || 'Invalid coupon code.');
            } else {
                setAppliedCoupon(data);
                setCouponInput(data.code);
                checkoutForm.setData('coupon_code', data.code);
            }
        } catch {
            setCouponError('Could not validate promo code.');
        } finally {
            setCheckingCoupon(false);
        }
    };

    const submitCheckout = (e) => {
        e.preventDefault();
        checkoutForm.post('/cart/checkout');
    };

    return (
        <AppLayout>
            <Head title="Campus Cart & Checkout" />
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#333333]">
                            Campus <span className="text-gradient-unx">Cart</span> ({items.length})
                        </h1>
                        <p className="text-sm text-[#666666] mt-1">
                            Review multiple campus items, apply a BAUET promo code, and send requests in one checkout.
                        </p>
                    </div>
                    <Link href="/marketplace" className="text-xs font-bold text-[#6537EB] hover:underline">
                        ← Continue Browsing
                    </Link>
                </div>

                {items.length === 0 ? (
                    <div className="card-unx p-12 text-center">
                        <ShoppingCart className="w-12 h-12 text-[#6537EB]/35 mx-auto mb-3" />
                        <h2 className="font-display text-lg font-extrabold text-[#333333]">Your Campus Cart is empty</h2>
                        <p className="text-xs text-[#666666] mt-1 mb-5">
                            Add books, calculators, or dorm gear from the marketplace to check out together.
                        </p>
                        <Link href="/marketplace" className="btn-unx-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold">
                            Explore Marketplace <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Cart Items List */}
                        <div className="lg:col-span-7 space-y-3">
                            {items.map((item) => {
                                const p = item.product;
                                return (
                                    <div key={item.id} className="card-unx p-4 flex items-center gap-4">
                                        <Link href={`/products/${p.slug}`} className="h-20 w-24 rounded-xl bg-slate-100 overflow-hidden shrink-0">
                                            {p.images?.[0]?.image_path ? (
                                                <img src={p.images[0].image_path} alt={p.title} className="h-full w-full object-cover" />
                                            ) : (
                                                <div className="h-full w-full flex items-center justify-center text-xs text-slate-400">No Image</div>
                                            )}
                                        </Link>
                                        <div className="min-w-0 flex-1">
                                            <Link href={`/products/${p.slug}`} className="font-bold text-sm text-[#333333] hover:text-[#6537EB] truncate block">
                                                {p.title}
                                            </Link>
                                            <div className="text-xs text-[#666666] mt-0.5">
                                                Seller: <span className="font-semibold">{p.seller?.full_name}</span> ({p.seller?.department})
                                            </div>
                                            <div className="mt-1.5 font-display text-base font-extrabold text-[#FA5A39]">
                                                {p.listing_type === 'giveaway' ? 'FREE' : `৳${Number(p.price).toLocaleString()}`}
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => router.delete(`/cart/${p.id}`, { preserveScroll: true })}
                                            className="p-2 rounded-xl border border-slate-200 text-rose-600 hover:bg-rose-50 shrink-0"
                                            title="Remove"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Checkout Summary & Coupon */}
                        <div className="lg:col-span-5">
                            <form onSubmit={submitCheckout} className="card-unx feature-bar-top p-6 space-y-4">
                                <h2 className="font-display text-lg font-extrabold text-[#333333]">Order Summary</h2>

                                {/* Promo Code */}
                                <div className="rounded-2xl bg-[#F8F9FA] border border-slate-200/80 p-3.5 space-y-2.5">
                                    <label className="flex items-center gap-1.5 text-xs font-bold text-[#333333]">
                                        <Tag className="w-3.5 h-3.5 text-[#6537EB]" /> Promo / Voucher Code
                                    </label>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={couponInput}
                                            onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                                            placeholder="e.g. BAUET10"
                                            className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold uppercase focus:border-[#6537EB] focus:outline-none"
                                        />
                                        <button
                                            type="button"
                                            disabled={checkingCoupon}
                                            onClick={() => applyCoupon()}
                                            className="btn-unx-purple px-4 py-2 text-xs font-bold disabled:opacity-60"
                                        >
                                            Apply
                                        </button>
                                    </div>
                                    {couponError && <p className="text-xs font-semibold text-rose-600">{couponError}</p>}
                                    {appliedCoupon && (
                                        <div className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800">
                                            <span className="flex items-center gap-1.5 font-bold">
                                                <CheckCircle2 className="w-4 h-4" /> {appliedCoupon.code} (-৳{Number(appliedCoupon.discount).toLocaleString()})
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setAppliedCoupon(null);
                                                    checkoutForm.setData('coupon_code', '');
                                                }}
                                            >
                                                <X className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    )}
                                    {coupons.length > 0 && !appliedCoupon && (
                                        <div className="flex flex-wrap gap-1.5 pt-1">
                                            {coupons.map((c) => (
                                                <button
                                                    key={c.id}
                                                    type="button"
                                                    onClick={() => applyCoupon(c.code)}
                                                    className="inline-flex items-center gap-1 rounded-full bg-[#6537EB]/10 px-2.5 py-1 text-[11px] font-bold text-[#6537EB] hover:bg-[#6537EB] hover:text-white transition"
                                                >
                                                    <Sparkles className="w-3 h-3" /> {c.code}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Meetup & Payment */}
                                <div>
                                    <label className="flex items-center gap-1 text-xs font-bold text-[#666666] mb-1">
                                        <MapPin className="w-3.5 h-3.5 text-[#FA5A39]" /> Campus Meetup Spot
                                    </label>
                                    <select
                                        value={checkoutForm.data.proposed_meetup}
                                        onChange={(e) => checkoutForm.setData('proposed_meetup', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3 py-2.5 text-xs font-semibold"
                                    >
                                        {campusSpots.map((s) => (
                                            <option key={s} value={s}>{s}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-[#666666] mb-1.5">Preferred Payment Method</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {[
                                            { id: 'bkash', label: 'bKash' },
                                            { id: 'nagad', label: 'Nagad' },
                                            { id: 'bank', label: 'Bank / Card' },
                                            { id: 'cash', label: 'Cash on Meetup' },
                                        ].map((pm) => (
                                            <button
                                                key={pm.id}
                                                type="button"
                                                onClick={() => checkoutForm.setData('payment_method', pm.id)}
                                                className={`rounded-xl border-2 px-3 py-2 text-xs font-bold transition ${
                                                    checkoutForm.data.payment_method === pm.id
                                                        ? 'border-[#6537EB] bg-[#6537EB]/10 text-[#6537EB]'
                                                        : 'border-slate-200 bg-slate-50 text-slate-600'
                                                }`}
                                            >
                                                {pm.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-[#666666] mb-1">Note to Sellers (optional)</label>
                                    <input
                                        type="text"
                                        value={checkoutForm.data.note}
                                        onChange={(e) => checkoutForm.setData('note', e.target.value)}
                                        placeholder="e.g. Available after 2 PM near Central Library"
                                        className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3 py-2 text-xs"
                                    />
                                </div>

                                <div className="border-t border-slate-100 pt-3 space-y-1.5 text-sm">
                                    <div className="flex justify-between text-[#666666]">
                                        <span>Subtotal ({items.length} items)</span>
                                        <span className="font-semibold">৳{subtotal.toLocaleString()}</span>
                                    </div>
                                    {discount > 0 && (
                                        <div className="flex justify-between text-emerald-700 font-semibold">
                                            <span>Promo Discount</span>
                                            <span>-৳{discount.toLocaleString()}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between text-base font-extrabold text-[#333333] pt-1">
                                        <span>Estimated Total</span>
                                        <span className="text-[#FA5A39]">৳{total.toLocaleString()}</span>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={checkoutForm.processing}
                                    className="btn-unx-primary w-full py-3 text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60"
                                >
                                    Complete Campus Checkout <ArrowRight className="w-4 h-4" />
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
