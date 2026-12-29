import { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
    CheckCircle2,
    Clock,
    MapPin,
    Star,
    XCircle,
    X,
    CreditCard,
    Wallet,
    Banknote,
    Landmark,
    ShieldCheck,
    Printer,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';

const PAYMENT_BADGES = {
    bkash: { label: 'bKash', cls: 'bg-[#E2136E]/10 text-[#E2136E] border-[#E2136E]/25' },
    nagad: { label: 'Nagad', cls: 'bg-[#F6921E]/15 text-[#B45309] border-[#F6921E]/30' },
    bank: { label: 'Bank / Card', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
    cash: { label: 'Cash on Meetup', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
};

const GATEWAYS = [
    {
        id: 'bkash',
        name: 'bKash',
        subtitle: 'Instant MFS Wallet',
        Icon: Wallet,
        borderActive: 'border-[#E2136E] bg-[#E2136E]/8 text-[#E2136E]',
        btnCls: 'bg-[#E2136E] hover:bg-[#c81061] text-white',
        accountLabel: 'bKash Wallet Number',
        accountPlaceholder: '017XXXXXXXX',
    },
    {
        id: 'nagad',
        name: 'Nagad',
        subtitle: 'Instant MFS Wallet',
        Icon: Wallet,
        borderActive: 'border-[#F6921E] bg-[#F6921E]/10 text-[#B45309]',
        btnCls: 'bg-[#F6921E] hover:bg-[#d97b11] text-white',
        accountLabel: 'Nagad Wallet Number',
        accountPlaceholder: '018XXXXXXXX',
    },
    {
        id: 'bank',
        name: 'Bank / Card',
        subtitle: 'SSLCommerz / DBBL / Visa',
        Icon: Landmark,
        borderActive: 'border-blue-600 bg-blue-50 text-blue-700',
        btnCls: 'bg-blue-600 hover:bg-blue-700 text-white',
        accountLabel: 'Bank Name / Last 4 Card Digits',
        accountPlaceholder: 'DBBL Nexus / City Bank / Visa **** 4242',
    },
    {
        id: 'cash',
        name: 'Cash on Meetup',
        subtitle: 'Pay in person on campus',
        Icon: Banknote,
        borderActive: 'border-emerald-600 bg-emerald-50 text-emerald-700',
        btnCls: 'bg-emerald-600 hover:bg-emerald-700 text-white',
        accountLabel: null,
        accountPlaceholder: null,
    },
];

export default function TransactionsIndex({ transactions = [] }) {
    const [reviewTx, setReviewTx] = useState(null);
    const [payTx, setPayTx] = useState(null);

    const reviewForm = useForm({
        rating: 5,
        comment: '',
    });

    const payForm = useForm({
        payment_method: 'bkash',
        payer_account: '',
        payment_reference: '',
    });

    const openPayModal = (tx) => {
        payForm.setData({
            payment_method: tx.payment_method || 'bkash',
            payer_account: '',
            payment_reference: '',
        });
        setPayTx(tx);
    };

    const submitPayment = (e) => {
        e.preventDefault();
        payForm.post(`/transactions/${payTx.id}/pay`, {
            onSuccess: () => {
                payForm.reset();
                setPayTx(null);
            },
        });
    };

    const submitReview = (e) => {
        e.preventDefault();
        reviewForm.post(`/transactions/${reviewTx.id}/review`, {
            onSuccess: () => {
                reviewForm.reset();
                setReviewTx(null);
            },
        });
    };

    const printReceipt = (tx) => {
        const itemsHtml = (tx.items || [])
            .map((it) => `<tr><td style="padding:8px;border-bottom:1px solid #eee">${it.product?.title || 'Item'}</td><td style="padding:8px;border-bottom:1px solid #eee;text-align:right">৳${Number(it.agreed_price || tx.agreed_amount || 0).toLocaleString()}</td></tr>`)
            .join('');
        const win = window.open('', '_blank', 'width=640,height=720');
        if (!win) return;
        win.document.write(`
            <html><head><title>BAUETExchange Receipt - ${tx.transaction_code}</title></head>
            <body style="font-family:Segoe UI,Arial,sans-serif;padding:32px;color:#222">
                <h2 style="margin:0;color:#6537EB">BAUETExchange — Campus Deal Receipt</h2>
                <p style="margin:4px 0 20px;color:#666;font-size:13px">Bangladesh Army University of Engineering &amp; Technology, Qadirabad Cantonment</p>
                <div style="background:#f8f9fa;padding:14px;border-radius:10px;font-size:13px;margin-bottom:20px">
                    <div><strong>Receipt Code:</strong> ${tx.transaction_code}</div>
                    <div><strong>Type:</strong> ${tx.transaction_type.toUpperCase()} • <strong>Status:</strong> ${tx.status.toUpperCase()}</div>
                    <div><strong>Buyer / Initiator:</strong> ${tx.initiator?.full_name || ''} (${tx.initiator?.department || ''})</div>
                    <div><strong>Seller / Partner:</strong> ${tx.counterparty?.full_name || ''} (${tx.counterparty?.department || ''})</div>
                    <div><strong>Meetup Spot:</strong> ${tx.meetup_location || 'BAUET Campus'}</div>
                    <div><strong>Payment:</strong> ${(tx.payment_method || 'cash').toUpperCase()} (${(tx.payment_status || 'unpaid').toUpperCase()})${tx.payment_reference ? ` • Ref: ${tx.payment_reference}` : ''}</div>
                </div>
                <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:20px">
                    <thead><tr><th style="text-align:left;padding:8px;border-bottom:2px solid #6537EB">Item</th><th style="text-align:right;padding:8px;border-bottom:2px solid #6537EB">Amount</th></tr></thead>
                    <tbody>${itemsHtml}</tbody>
                </table>
                <div style="text-align:right;font-size:18px;font-weight:800;color:#FA5A39">Total: ৳${Number(tx.agreed_amount || 0).toLocaleString()}</div>
                <p style="margin-top:32px;font-size:11px;color:#888">Generated via BAUETExchange Verified Campus Marketplace.</p>
                <script>window.onload=function(){window.print();}</script>
            </body></html>
        `);
        win.document.close();
    };

    const selectedGateway = GATEWAYS.find((g) => g.id === payForm.data.payment_method) || GATEWAYS[0];

    return (
        <AppLayout>
            <Head title="Campus Transactions" />
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-6">
                    <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#333333]">
                        Campus <span className="text-gradient-unx">Transactions</span> ({transactions.length})
                    </h1>
                    <p className="text-sm text-[#666666] mt-1">
                        Pay safely via <strong>bKash</strong>, <strong>Nagad</strong>, <strong>Bank / Card Gateway</strong>, or <strong>Cash on Campus Meetup</strong>. Both students confirm handoff to complete and unlock verified reviews.
                    </p>
                </div>

                {transactions.length === 0 ? (
                    <div className="card-unx p-14 text-center text-sm text-[#666666]">
                        No transactions yet. Once a buy or exchange request is accepted, it appears here.
                    </div>
                ) : (
                    <div className="space-y-4">
                        {transactions.map((tx) => {
                            const iConfirmed = tx.my_role === 'initiator' ? tx.initiator_confirmed : tx.counterparty_confirmed;
                            const partner = tx.my_role === 'initiator' ? tx.counterparty : tx.initiator;
                            const payMeta = PAYMENT_BADGES[tx.payment_method] || PAYMENT_BADGES.cash;
                            const isBuyer = tx.my_role === 'initiator';
                            const canPay = isBuyer && tx.status === 'in_progress' && tx.transaction_type === 'buy' && tx.payment_status !== 'paid';

                            return (
                                <div key={tx.id} className="card-unx p-6">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                                        <div>
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="font-mono text-xs font-extrabold text-[#333333] bg-[#F8F9FA] border border-slate-200 px-2.5 py-1 rounded-lg">
                                                    {tx.transaction_code}
                                                </span>
                                                <span className="uppercase text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#6537EB]/10 text-[#6537EB]">
                                                    {tx.transaction_type}
                                                </span>
                                                <span className={`uppercase text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                                                    tx.status === 'completed' ? 'bg-emerald-100 text-emerald-800'
                                                    : tx.status === 'cancelled' ? 'bg-rose-100 text-rose-700'
                                                    : 'bg-amber-100 text-amber-800'
                                                }`}>
                                                    {tx.status.replace('_', ' ')}
                                                </span>

                                                {tx.transaction_type === 'buy' && (
                                                    <>
                                                        <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${payMeta.cls}`}>
                                                            {payMeta.label}
                                                        </span>
                                                        <span className={`uppercase text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${
                                                            tx.payment_status === 'paid'
                                                                ? 'bg-emerald-600 text-white'
                                                                : 'bg-slate-100 text-slate-600'
                                                        }`}>
                                                            {tx.payment_status === 'paid' ? 'Paid ✓' : 'Unpaid'}
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                            <div className="mt-2 text-xs text-[#666666] flex flex-wrap gap-3">
                                                <span>With: <strong className="text-[#333333]">{partner?.full_name}</strong> ({partner?.department})</span>
                                                {partner?.phone && <span>Phone: <strong>{partner.phone}</strong></span>}
                                                <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#FA5A39]" /> {tx.meetup_location}</span>
                                                {tx.payment_reference && (
                                                    <span className="font-mono text-[#6537EB] font-bold">Ref: {tx.payment_reference}</span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="text-left sm:text-right">
                                            {tx.transaction_type === 'buy' && (
                                                <div className="font-display text-xl font-extrabold text-[#FA5A39]">
                                                    ৳{Number(tx.agreed_amount).toLocaleString()}
                                                </div>
                                            )}
                                            <div className="text-[11px] font-medium text-[#888888]">
                                                {tx.transaction_type === 'buy'
                                                    ? `${payMeta.label} • Campus Handoff`
                                                    : 'Campus Handoff'}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Items */}
                                    <div className="py-4 space-y-2">
                                        {tx.items?.map((item) => (
                                            <div key={item.id} className="flex items-center justify-between text-sm bg-[#F8F9FA] rounded-xl px-3.5 py-2.5">
                                                <span className="font-bold text-[#333333]">{item.product?.title}</span>
                                                <span className="text-xs font-semibold text-[#888888] capitalize">{item.item_role.replace('_', ' ')}</span>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Confirmation Status & Actions */}
                                    <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <div className="flex items-center gap-4 text-xs">
                                            <span className={`inline-flex items-center gap-1 font-semibold ${tx.initiator_confirmed ? 'text-emerald-700' : 'text-slate-400'}`}>
                                                {tx.initiator_confirmed ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                                                {tx.initiator?.full_name}
                                            </span>
                                            <span className={`inline-flex items-center gap-1 font-semibold ${tx.counterparty_confirmed ? 'text-emerald-700' : 'text-slate-400'}`}>
                                                {tx.counterparty_confirmed ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                                                {tx.counterparty?.full_name}
                                            </span>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            {canPay && (
                                                <button
                                                    type="button"
                                                    onClick={() => openPayModal(tx)}
                                                    className="btn-unx-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold"
                                                >
                                                    <CreditCard className="w-4 h-4" /> Pay Now (bKash / Nagad / Bank / Cash)
                                                </button>
                                            )}

                                            {tx.status === 'in_progress' && (
                                                <>
                                                    {!iConfirmed ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => router.post(`/transactions/${tx.id}/confirm`)}
                                                            className="btn-unx-purple inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold"
                                                        >
                                                            <CheckCircle2 className="w-4 h-4" /> Confirm Campus Handoff
                                                        </button>
                                                    ) : (
                                                        <span className="text-xs font-bold text-[#6537EB] px-3 py-1.5 rounded-full bg-[#6537EB]/10">
                                                            You confirmed — awaiting partner
                                                        </span>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => router.post(`/transactions/${tx.id}/cancel`)}
                                                        className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-2 text-xs font-bold text-[#E84852] hover:bg-rose-50"
                                                    >
                                                        <XCircle className="w-3.5 h-3.5" /> Cancel
                                                    </button>
                                                </>
                                            )}

                                            {tx.status === 'completed' && !tx.has_reviewed && (
                                                <button
                                                    type="button"
                                                    onClick={() => setReviewTx(tx)}
                                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#FA5A39] px-4 py-2 text-xs font-bold text-white hover:opacity-90"
                                                >
                                                    <Star className="w-3.5 h-3.5 fill-current" /> Leave Verified Review
                                                </button>
                                            )}

                                            {tx.status === 'completed' && tx.has_reviewed && (
                                                <span className="text-xs font-bold text-emerald-700">Review submitted ✓</span>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() => printReceipt(tx)}
                                                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-[#6537EB] hover:text-[#6537EB]"
                                                title="Print / Download Receipt"
                                            >
                                                <Printer className="w-3.5 h-3.5" /> Receipt
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Interactive Payment Gateway Modal (bKash / Nagad / Bank / Cash) */}
            {payTx && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
                    <div className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-7 shadow-2xl">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h3 className="font-display text-lg font-extrabold text-[#333333]">
                                    Campus Payment Checkout
                                </h3>
                                <p className="text-xs text-[#666666]">
                                    {payTx.transaction_code} • Payable: <strong className="text-[#FA5A39]">৳{Number(payTx.agreed_amount).toLocaleString()}</strong>
                                </p>
                            </div>
                            <button type="button" onClick={() => setPayTx(null)} className="p-1.5 rounded-full hover:bg-slate-100">
                                <X className="w-5 h-5 text-slate-500" />
                            </button>
                        </div>

                        <form onSubmit={submitPayment} className="space-y-4">
                            <div className="grid grid-cols-2 gap-2.5">
                                {GATEWAYS.map(({ id, name, subtitle, Icon, borderActive }) => {
                                    const active = payForm.data.payment_method === id;
                                    return (
                                        <button
                                            key={id}
                                            type="button"
                                            onClick={() => payForm.setData('payment_method', id)}
                                            className={`flex items-start gap-2.5 rounded-2xl border-2 p-3 text-left transition ${
                                                active ? borderActive : 'border-slate-200 bg-[#F8F9FA] text-[#333333] hover:border-slate-300'
                                            }`}
                                        >
                                            <Icon className="w-5 h-5 shrink-0 mt-0.5" />
                                            <div>
                                                <div className="text-xs font-extrabold">{name}</div>
                                                <div className="text-[11px] opacity-80">{subtitle}</div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            {selectedGateway.id !== 'cash' ? (
                                <div className="rounded-2xl bg-[#F8F9FA] border border-slate-200 p-4 space-y-3">
                                    <div>
                                        <label className="block text-xs font-bold text-[#666666] mb-1">
                                            {selectedGateway.accountLabel}
                                        </label>
                                        <input
                                            type="text"
                                            value={payForm.data.payer_account}
                                            onChange={(e) => payForm.setData('payer_account', e.target.value)}
                                            placeholder={selectedGateway.accountPlaceholder}
                                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-[#6537EB] focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-[#666666] mb-1">
                                            TrxID / Gateway Reference <span className="font-normal text-[#888888]">(optional — auto-generated in sandbox)</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={payForm.data.payment_reference}
                                            onChange={(e) => payForm.setData('payment_reference', e.target.value)}
                                            placeholder="e.g., BKS92A7K10 or leave blank for instant sandbox pay"
                                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-[#6537EB] focus:outline-none"
                                        />
                                    </div>
                                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#666666]">
                                        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                                        Secured gateway sandbox — seller is notified immediately with your TrxID.
                                    </div>
                                </div>
                            ) : (
                                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-900">
                                    <strong>Cash on Campus Meetup:</strong> Pay <strong>৳{Number(payTx.agreed_amount).toLocaleString()}</strong> directly to the seller when you inspect the item at <strong>{payTx.meetup_location}</strong>. Payment marks as Paid automatically once both students confirm handoff.
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={payForm.processing}
                                className={`w-full rounded-full py-3 text-sm font-extrabold shadow-md transition disabled:opacity-60 ${selectedGateway.btnCls}`}
                            >
                                {selectedGateway.id === 'cash'
                                    ? 'Confirm Cash on Campus Meetup'
                                    : `Pay ৳${Number(payTx.agreed_amount).toLocaleString()} via ${selectedGateway.name}`}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Review Modal */}
            {reviewTx && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
                    <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-display text-lg font-extrabold text-[#333333]">Rate Your Campus Experience</h3>
                            <button type="button" onClick={() => setReviewTx(null)} className="p-1 rounded-full hover:bg-slate-100">
                                <X className="w-5 h-5 text-slate-500" />
                            </button>
                        </div>
                        <form onSubmit={submitReview} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-[#666666] mb-2">Rating</label>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4, 5].map((n) => (
                                        <button
                                            key={n}
                                            type="button"
                                            onClick={() => reviewForm.setData('rating', n)}
                                            className={`h-10 w-10 rounded-xl font-bold text-lg transition ${
                                                reviewForm.data.rating >= n ? 'bg-[#FA5A39] text-white' : 'bg-slate-100 text-slate-400'
                                            }`}
                                        >
                                            ★
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-[#666666] mb-1">Comment</label>
                                <textarea
                                    rows={3}
                                    value={reviewForm.data.comment}
                                    onChange={(e) => reviewForm.setData('comment', e.target.value)}
                                    placeholder="Was the item as described? Punctual campus handoff?"
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                                />
                            </div>
                            <button type="submit" disabled={reviewForm.processing} className="btn-unx-primary w-full py-2.5 text-sm font-bold">
                                Submit Review
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
