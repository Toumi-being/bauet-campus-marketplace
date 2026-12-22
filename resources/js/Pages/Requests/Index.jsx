import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Check, X, Repeat, ShoppingBag, MapPin } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';

const STATUS_STYLE = {
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    rejected: 'bg-rose-50 text-rose-700 border-rose-200',
    cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function RequestsIndex({
    incomingBuy = [],
    outgoingBuy = [],
    incomingExchange = [],
    outgoingExchange = [],
}) {
    const [tab, setTab] = useState('incoming');

    return (
        <AppLayout>
            <Head title="Buy & Exchange Requests" />
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                        <h1 className="text-2xl font-extrabold text-slate-900">Buy &amp; Exchange Requests</h1>
                        <p className="text-sm text-slate-500 mt-1">Accepting a request reserves the item(s) and opens a campus handoff transaction.</p>
                    </div>
                    <div className="inline-flex rounded-2xl bg-white border border-slate-200 p-1">
                        <button
                            type="button"
                            onClick={() => setTab('incoming')}
                            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${tab === 'incoming' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
                        >
                            Incoming ({incomingBuy.length + incomingExchange.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setTab('outgoing')}
                            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${tab === 'outgoing' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
                        >
                            Sent by Me ({outgoingBuy.length + outgoingExchange.length})
                        </button>
                    </div>
                </div>

                {tab === 'incoming' ? (
                    <div className="space-y-8">
                        {/* Incoming Buy Requests */}
                        <section>
                            <h2 className="text-base font-extrabold text-slate-900 mb-3 flex items-center gap-2">
                                <ShoppingBag className="w-4 h-4 text-emerald-600" /> Incoming Buy / Claim Requests ({incomingBuy.length})
                            </h2>
                            {incomingBuy.length === 0 ? (
                                <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
                                    No incoming buy requests yet.
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {incomingBuy.map((req) => (
                                        <div key={req.id} className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                            <div>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <Link href={`/products/${req.product?.slug}`} className="font-bold text-slate-900 hover:text-emerald-700">
                                                        {req.product?.title}
                                                    </Link>
                                                    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${STATUS_STYLE[req.status]}`}>
                                                        {req.status}
                                                    </span>
                                                </div>
                                                <div className="mt-1 text-xs text-slate-600 flex flex-wrap gap-3">
                                                    <span>From: <strong className="text-slate-900">{req.buyer?.full_name}</strong> ({req.buyer?.department})</span>
                                                    <span>Offer: <strong className="text-[#FA5A39]">৳{Number(req.offered_price).toLocaleString()}</strong></span>
                                                    <span className="uppercase font-bold text-[#6537EB]">Pay: {req.payment_method || 'cash'}</span>
                                                    {req.proposed_meetup && <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" /> {req.proposed_meetup}</span>}
                                                </div>
                                                {req.message && <p className="mt-2 text-xs text-slate-500 italic">"{req.message}"</p>}
                                            </div>
                                            {req.status === 'pending' && (
                                                <div className="flex items-center gap-2 shrink-0">
                                                    <button
                                                        type="button"
                                                        onClick={() => router.post(`/buy-requests/${req.id}/accept`)}
                                                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                                                    >
                                                        <Check className="w-3.5 h-3.5" /> Accept &amp; Reserve
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => router.post(`/buy-requests/${req.id}/reject`)}
                                                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"
                                                    >
                                                        <X className="w-3.5 h-3.5" /> Decline
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>

                        {/* Incoming Exchange Requests */}
                        <section>
                            <h2 className="text-base font-extrabold text-slate-900 mb-3 flex items-center gap-2">
                                <Repeat className="w-4 h-4 text-indigo-600" /> Incoming Exchange Proposals ({incomingExchange.length})
                            </h2>
                            {incomingExchange.length === 0 ? (
                                <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
                                    No incoming exchange proposals yet.
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {incomingExchange.map((ex) => (
                                        <div key={ex.id} className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                            <div>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="font-bold text-indigo-700">{ex.offered_product?.title}</span>
                                                    <span className="text-xs text-slate-400">⇄ for your</span>
                                                    <span className="font-bold text-slate-900">{ex.target_product?.title}</span>
                                                    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${STATUS_STYLE[ex.status]}`}>
                                                        {ex.status}
                                                    </span>
                                                </div>
                                                <div className="mt-1 text-xs text-slate-600">
                                                    Proposed by <strong>{ex.requester?.full_name}</strong> ({ex.requester?.department}) • Meetup: {ex.proposed_meetup}
                                                </div>
                                                {ex.message && <p className="mt-2 text-xs text-slate-500 italic">"{ex.message}"</p>}
                                            </div>
                                            {ex.status === 'pending' && (
                                                <div className="flex items-center gap-2 shrink-0">
                                                    <button
                                                        type="button"
                                                        onClick={() => router.post(`/exchange-requests/${ex.id}/accept`)}
                                                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                                                    >
                                                        <Check className="w-3.5 h-3.5" /> Accept Swap
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => router.post(`/exchange-requests/${ex.id}/reject`)}
                                                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"
                                                    >
                                                        <X className="w-3.5 h-3.5" /> Decline
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {/* Outgoing Buy */}
                        <section>
                            <h2 className="text-base font-extrabold text-slate-900 mb-3">My Sent Buy Requests ({outgoingBuy.length})</h2>
                            {outgoingBuy.length === 0 ? (
                                <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
                                    You haven't sent any buy requests yet.
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {outgoingBuy.map((req) => (
                                        <div key={req.id} className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                            <div>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <Link href={`/products/${req.product?.slug}`} className="font-bold text-slate-900 hover:text-emerald-700">{req.product?.title}</Link>
                                                    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${STATUS_STYLE[req.status]}`}>{req.status}</span>
                                                </div>
                                                <div className="mt-1 text-xs text-slate-500">
                                                    Seller: {req.product?.seller?.full_name} • Offer: ৳{Number(req.offered_price).toLocaleString()} • Pay: <strong className="uppercase text-[#6537EB]">{req.payment_method || 'cash'}</strong>
                                                </div>
                                            </div>
                                            {req.status === 'pending' && (
                                                <button
                                                    type="button"
                                                    onClick={() => router.post(`/buy-requests/${req.id}/cancel`)}
                                                    className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"
                                                >
                                                    Cancel Request
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>

                        {/* Outgoing Exchange */}
                        <section>
                            <h2 className="text-base font-extrabold text-slate-900 mb-3">My Sent Exchange Proposals ({outgoingExchange.length})</h2>
                            {outgoingExchange.length === 0 ? (
                                <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
                                    You haven't proposed any exchanges yet.
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {outgoingExchange.map((ex) => (
                                        <div key={ex.id} className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                            <div>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="font-bold text-indigo-700">{ex.offered_product?.title}</span>
                                                    <span className="text-xs text-slate-400">⇄</span>
                                                    <span className="font-bold text-slate-900">{ex.target_product?.title}</span>
                                                    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${STATUS_STYLE[ex.status]}`}>{ex.status}</span>
                                                </div>
                                                <div className="mt-1 text-xs text-slate-500">Owner: {ex.owner?.full_name}</div>
                                            </div>
                                            {ex.status === 'pending' && (
                                                <button
                                                    type="button"
                                                    onClick={() => router.post(`/exchange-requests/${ex.id}/cancel`)}
                                                    className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"
                                                >
                                                    Cancel Proposal
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
