import { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    Heart,
    MapPin,
    ShieldCheck,
    Star,
    MessageSquare,
    ShoppingBag,
    Repeat,
    Flag,
    Edit3,
    Eye,
    Clock,
    X,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import ProductCard from '@/Components/ProductCard';

export default function Show({
    product,
    isFavorited,
    isOwner,
    sellerStats,
    myAvailableProducts = [],
    hasPendingBuyRequest,
    related = [],
    campusSpots = [],
}) {
    const [activeImg, setActiveImg] = useState(0);
    const [modal, setModal] = useState(null); // 'buy' | 'exchange' | 'report' | null

    const buyForm = useForm({
        offered_price: product.listing_type === 'giveaway' ? 0 : Number(product.price || 0),
        proposed_meetup: product.meetup_location || campusSpots[0] || 'BAUET Central Library',
        payment_method: 'bkash',
        message: '',
    });

    const exchangeForm = useForm({
        offered_product_id: myAvailableProducts[0]?.id || '',
        proposed_meetup: product.meetup_location || campusSpots[0] || 'BAUET Central Library',
        message: '',
    });

    const reportForm = useForm({
        reported_product_id: product.id,
        reported_user_id: product.seller_id,
        reason: 'Suspicious / Fake Listing',
        details: '',
    });

    const submitBuy = (e) => {
        e.preventDefault();
        buyForm.post(`/products/${product.id}/buy-request`, {
            onSuccess: () => setModal(null),
        });
    };

    const submitExchange = (e) => {
        e.preventDefault();
        exchangeForm.post(`/products/${product.id}/exchange-request`, {
            onSuccess: () => setModal(null),
        });
    };

    const submitReport = (e) => {
        e.preventDefault();
        reportForm.post('/reports', {
            onSuccess: () => {
                reportForm.reset('details');
                setModal(null);
            },
        });
    };

    const images = product.images || [];
    const currentImage = images[activeImg]?.image_path || null;

    return (
        <AppLayout>
            <Head title={product.title} />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Breadcrumb */}
                <div className="text-xs font-medium text-slate-500 mb-5 flex items-center gap-2">
                    <Link href="/marketplace" className="hover:text-emerald-700">Marketplace</Link>
                    <span>/</span>
                    <Link href={`/marketplace?category=${product.category?.slug}`} className="hover:text-emerald-700">
                        {product.category?.name}
                    </Link>
                    <span>/</span>
                    <span className="text-slate-800 truncate">{product.title}</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left: Image Gallery */}
                    <div className="lg:col-span-7">
                        <div className="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-sm">
                            <div className="aspect-[16/11] bg-slate-100 flex items-center justify-center overflow-hidden">
                                {currentImage ? (
                                    <img src={currentImage} alt={product.title} className="h-full w-full object-cover" />
                                ) : (
                                    <div className="text-slate-400 text-sm font-medium">No photos uploaded for this listing</div>
                                )}
                            </div>
                            {images.length > 1 && (
                                <div className="p-3 flex gap-2.5 overflow-x-auto border-t border-slate-100">
                                    {images.map((img, i) => (
                                        <button
                                            key={img.id}
                                            type="button"
                                            onClick={() => setActiveImg(i)}
                                            className={`h-16 w-20 rounded-xl overflow-hidden border-2 shrink-0 transition ${
                                                i === activeImg ? 'border-emerald-600 ring-2 ring-emerald-500/20' : 'border-transparent opacity-70 hover:opacity-100'
                                            }`}
                                        >
                                            <img src={img.image_path} alt="" className="h-full w-full object-cover" />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Description */}
                        <div className="mt-6 rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
                            <h2 className="text-base font-extrabold text-slate-900 mb-3">Description &amp; Details</h2>
                            <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">{product.description}</p>
                            {product.exchange_preference && (
                                <div className="mt-4 rounded-2xl bg-indigo-50 border border-indigo-100 p-4 text-sm text-indigo-900">
                                    <span className="font-bold">Exchange Preference:</span> {product.exchange_preference}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right: Price, Actions & Seller Card */}
                    <div className="lg:col-span-5 space-y-5">
                        <div className="card-unx feature-bar-top p-6">
                            <div className="flex items-center justify-between gap-2 mb-3">
                                <span className="rounded-full bg-[#6537EB]/10 px-3 py-1 text-xs font-bold uppercase text-[#6537EB]">
                                    {product.listing_type}
                                </span>
                                <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${
                                    product.status === 'available' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                                }`}>
                                    {product.status}
                                </span>
                            </div>

                            <h1 className="font-display text-2xl font-extrabold text-[#333333] leading-snug">{product.title}</h1>

                            <div className="mt-3 flex items-baseline gap-2">
                                {product.listing_type === 'giveaway' ? (
                                    <span className="font-display text-3xl font-extrabold text-[#FA5A39]">FREE GIVEAWAY</span>
                                ) : product.listing_type === 'exchange' ? (
                                    <span className="font-display text-2xl font-extrabold text-[#6537EB]">Open for Campus Swap</span>
                                ) : (
                                    <>
                                        <span className="font-display text-3xl font-extrabold text-[#FA5A39]">
                                            ৳{Number(product.price || 0).toLocaleString()}
                                        </span>
                                        {product.is_negotiable && (
                                            <span className="text-xs font-semibold text-[#888888]">(Negotiable)</span>
                                        )}
                                    </>
                                )}
                            </div>

                            <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-600 border-y border-slate-100 py-4">
                                <div className="flex items-center gap-1.5">
                                    <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                                    <span>{product.meetup_location}</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <Eye className="w-4 h-4 text-slate-400 shrink-0" />
                                    <span>{product.views_count} views</span>
                                </div>
                                <div className="flex items-center gap-1.5 capitalize">
                                    <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                                    <span>Condition: {product.item_condition?.replace('_', ' ')}</span>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="mt-5 space-y-2.5">
                                {isOwner ? (
                                    <div className="flex gap-2">
                                        {['available', 'closed'].includes(product.status) && (
                                            <Link
                                                href={`/products/${product.id}/edit`}
                                                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white hover:bg-slate-800"
                                            >
                                                <Edit3 className="w-4 h-4" /> Edit Listing
                                            </Link>
                                        )}
                                        <Link
                                            href="/requests"
                                            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
                                        >
                                            Manage Requests
                                        </Link>
                                    </div>
                                ) : (
                                    <>
                                        {product.status === 'available' && (
                                            <>
                                                {['sell', 'giveaway', 'wanted'].includes(product.listing_type) && (
                                                    <button
                                                        type="button"
                                                        disabled={hasPendingBuyRequest}
                                                        onClick={() => setModal('buy')}
                                                        className="btn-unx-primary w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold disabled:opacity-60"
                                                    >
                                                        <ShoppingBag className="w-4 h-4" />
                                                        {hasPendingBuyRequest
                                                            ? 'Request Already Sent'
                                                            : product.listing_type === 'giveaway'
                                                            ? 'Request Free Giveaway'
                                                            : product.listing_type === 'wanted'
                                                            ? 'Offer This Item'
                                                            : 'Send Buy Request'}
                                                    </button>
                                                )}

                                                {['exchange', 'sell'].includes(product.listing_type) && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setModal('exchange')}
                                                        className="btn-unx-purple w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold"
                                                    >
                                                        <Repeat className="w-4 h-4" /> Propose Product Exchange
                                                    </button>
                                                )}
                                            </>
                                        )}

                                        <div className="grid grid-cols-2 gap-2.5">
                                            <Link
                                                href={`/messages?with=${product.seller_id}&product=${product.id}`}
                                                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50 transition"
                                            >
                                                <MessageSquare className="w-4 h-4" /> Message
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => router.post(`/favorites/${product.id}/toggle`, {}, { preserveScroll: true })}
                                                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
                                                    isFavorited
                                                        ? 'border-rose-200 bg-rose-50 text-rose-600'
                                                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                                }`}
                                            >
                                                <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
                                                {isFavorited ? 'Saved' : 'Save'}
                                            </button>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setModal('report')}
                                            className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-slate-400 hover:text-rose-600 transition"
                                        >
                                            <Flag className="w-3.5 h-3.5" /> Report suspicious listing
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Seller Card */}
                        {product.seller && (
                            <Link
                                href={`/students/${product.seller.id}`}
                                className="block rounded-3xl bg-white border border-slate-200 p-5 shadow-sm hover:border-emerald-300 transition"
                            >
                                <div className="flex items-center gap-3.5">
                                    <div className="h-12 w-12 rounded-2xl bg-emerald-100 text-emerald-800 font-extrabold flex items-center justify-center overflow-hidden shrink-0">
                                        {product.seller.avatar_path ? (
                                            <img src={product.seller.avatar_path} alt={product.seller.full_name} className="h-full w-full object-cover" />
                                        ) : (
                                            product.seller.full_name?.charAt(0)?.toUpperCase()
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-1.5">
                                            <span className="font-bold text-slate-900 truncate">{product.seller.full_name}</span>
                                            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                                        </div>
                                        <div className="text-xs text-slate-500">
                                            {product.seller.department}{product.seller.batch ? ` • Batch ${product.seller.batch}` : ''}
                                        </div>
                                        <div className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                                            <Star className="w-3.5 h-3.5 fill-current" />
                                            {sellerStats.reviewCount ? `${sellerStats.avgRating} (${sellerStats.reviewCount} reviews)` : 'New BAUET Seller'}
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        )}
                    </div>
                </div>

                {/* Related Listings */}
                {related.length > 0 && (
                    <section className="mt-14">
                        <h2 className="text-xl font-extrabold text-slate-900 mb-4">More in {product.category?.name}</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                            {related.map((item, i) => <ProductCard key={item.id} product={item} index={i} showFavorite={false} />)}
                        </div>
                    </section>
                )}
            </div>

            {/* Modals */}
            {modal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
                    <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-extrabold text-slate-900">
                                {modal === 'buy' && 'Send Buy / Claim Request'}
                                {modal === 'exchange' && 'Propose Product Exchange'}
                                {modal === 'report' && 'Report Listing'}
                            </h3>
                            <button type="button" onClick={() => setModal(null)} className="p-1.5 rounded-xl hover:bg-slate-100">
                                <X className="w-5 h-5 text-slate-500" />
                            </button>
                        </div>

                        {modal === 'buy' && (
                            <form onSubmit={submitBuy} className="space-y-4">
                                {product.listing_type !== 'giveaway' && (
                                    <>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-600 mb-1">Your Offer Price (৳)</label>
                                            <input
                                                type="number"
                                                min="0"
                                                value={buyForm.data.offered_price}
                                                onChange={(e) => buyForm.setData('offered_price', e.target.value)}
                                                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-slate-600 mb-1.5">Preferred Payment Method</label>
                                            <div className="grid grid-cols-2 gap-2">
                                                {[
                                                    { id: 'bkash', label: 'bKash', activeCls: 'border-[#E2136E] bg-[#E2136E]/10 text-[#E2136E]' },
                                                    { id: 'nagad', label: 'Nagad', activeCls: 'border-[#F6921E] bg-[#F6921E]/10 text-[#C26A06]' },
                                                    { id: 'bank', label: 'Bank / Card', activeCls: 'border-[#2563EB] bg-[#2563EB]/10 text-[#2563EB]' },
                                                    { id: 'cash', label: 'Cash on Meetup', activeCls: 'border-[#059669] bg-[#059669]/10 text-[#059669]' },
                                                ].map((pm) => (
                                                    <button
                                                        key={pm.id}
                                                        type="button"
                                                        onClick={() => buyForm.setData('payment_method', pm.id)}
                                                        className={`rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition ${
                                                            buyForm.data.payment_method === pm.id
                                                                ? pm.activeCls
                                                                : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                                                        }`}
                                                    >
                                                        {pm.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </>
                                )}
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 mb-1">Proposed Campus Meetup Spot</label>
                                    <select
                                        value={buyForm.data.proposed_meetup}
                                        onChange={(e) => buyForm.setData('proposed_meetup', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                                    >
                                        {campusSpots.map((s) => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 mb-1">Note to Seller</label>
                                    <textarea
                                        rows={3}
                                        value={buyForm.data.message}
                                        onChange={(e) => buyForm.setData('message', e.target.value)}
                                        placeholder="When can we meet on campus?"
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                                    />
                                </div>
                                <button type="submit" disabled={buyForm.processing} className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-700">
                                    Submit Request
                                </button>
                            </form>
                        )}

                        {modal === 'exchange' && (
                            myAvailableProducts.length === 0 ? (
                                <div className="text-center py-4">
                                    <p className="text-sm text-slate-600 mb-4">
                                        You need at least one available listing of your own to propose an exchange.
                                    </p>
                                    <Link href="/products/create" className="inline-flex rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white">
                                        Post an Item First
                                    </Link>
                                </div>
                            ) : (
                                <form onSubmit={submitExchange} className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-600 mb-1">Select Your Item to Offer</label>
                                        <select
                                            value={exchangeForm.data.offered_product_id}
                                            onChange={(e) => exchangeForm.setData('offered_product_id', e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                                            required
                                        >
                                            {myAvailableProducts.map((p) => (
                                                <option key={p.id} value={p.id}>{p.title} (৳{Number(p.price).toLocaleString()})</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-600 mb-1">Proposed Meetup Location</label>
                                        <select
                                            value={exchangeForm.data.proposed_meetup}
                                            onChange={(e) => exchangeForm.setData('proposed_meetup', e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                                        >
                                            {campusSpots.map((s) => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-600 mb-1">Swap Message</label>
                                        <textarea
                                            rows={3}
                                            value={exchangeForm.data.message}
                                            onChange={(e) => exchangeForm.setData('message', e.target.value)}
                                            placeholder="Describe your item's condition and meetup timing..."
                                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                                        />
                                    </div>
                                    <button type="submit" disabled={exchangeForm.processing} className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-bold text-white hover:bg-indigo-700">
                                        Send Exchange Proposal
                                    </button>
                                </form>
                            )
                        )}

                        {modal === 'report' && (
                            <form onSubmit={submitReport} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 mb-1">Reason</label>
                                    <select
                                        value={reportForm.data.reason}
                                        onChange={(e) => reportForm.setData('reason', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                                    >
                                        <option>Suspicious / Fake Listing</option>
                                        <option>Prohibited Campus Item</option>
                                        <option>Harassment / Misconduct</option>
                                        <option>Duplicate or Spam</option>
                                        <option>Misleading Price or Condition</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 mb-1">Details</label>
                                    <textarea
                                        rows={3}
                                        value={reportForm.data.details}
                                        onChange={(e) => reportForm.setData('details', e.target.value)}
                                        placeholder="Explain why this listing should be reviewed by BAUET admins..."
                                        required
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                                    />
                                </div>
                                <button type="submit" disabled={reportForm.processing} className="w-full rounded-xl bg-rose-600 py-2.5 text-sm font-bold text-white hover:bg-rose-700">
                                    Submit Report
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
