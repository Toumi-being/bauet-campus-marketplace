import { Head, Link, router } from '@inertiajs/react';
import { PlusCircle, Package, Repeat, ShoppingBag, Star, Edit3, Trash2, ExternalLink, ArrowUpCircle, CheckCircle2, RotateCcw } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';

export default function Dashboard({ listings = [], stats = {} }) {
    const handleDelete = (product) => {
        if (!window.confirm(`Delete "${product.title}"? This cannot be undone.`)) return;
        router.delete(`/products/${product.id}`, { preserveScroll: true });
    };

    const cards = [
        { label: 'Active Listings', value: stats.availableListings ?? 0, Icon: Package, cls: 'text-emerald-600 bg-emerald-50' },
        { label: 'Pending Requests', value: stats.pendingRequests ?? 0, Icon: Repeat, cls: 'text-indigo-600 bg-indigo-50', href: '/requests' },
        { label: 'Active Transactions', value: stats.activeTransactions ?? 0, Icon: ShoppingBag, cls: 'text-amber-600 bg-amber-50', href: '/transactions' },
        { label: 'Student Rating', value: stats.reviewCount ? `${stats.avgRating} ★ (${stats.reviewCount})` : 'New', Icon: Star, cls: 'text-rose-600 bg-rose-50' },
    ];

    return (
        <AppLayout>
            <Head title="My Dashboard" />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Student Dashboard</h1>
                        <p className="text-sm text-slate-500 mt-1">Manage your campus listings, buy/exchange requests, and transactions.</p>
                    </div>
                    <Link
                        href="/products/create"
                        className="btn-unx-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold"
                    >
                        <PlusCircle className="w-4 h-4" /> Post New Item
                    </Link>
                </div>

                {/* KPI Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    {cards.map(({ label, value, Icon, cls, href }) => {
                        const inner = (
                            <div className="card-unx feature-bar-top p-5">
                                <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl mb-3 ${cls}`}>
                                    <Icon className="w-5 h-5" />
                                </div>
                                <div className="font-display text-2xl font-extrabold text-[#333333]">{value}</div>
                                <div className="text-xs font-semibold text-[#666666] mt-0.5">{label}</div>
                            </div>
                        );
                        return href ? <Link key={label} href={href}>{inner}</Link> : <div key={label}>{inner}</div>;
                    })}
                </div>

                {/* My Listings Table */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                        <h2 className="text-base font-extrabold text-slate-900">My Listings ({listings.length})</h2>
                        <div className="flex gap-2">
                            <Link href="/requests" className="text-xs font-bold text-emerald-700 hover:underline">View Requests →</Link>
                        </div>
                    </div>

                    {listings.length === 0 ? (
                        <div className="p-12 text-center">
                            <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                            <h3 className="text-base font-bold text-slate-800">You haven't posted any items yet</h3>
                            <p className="text-sm text-slate-500 mt-1 mb-5">Sell unused textbooks, swap gadgets, post a free giveaway, or ask for a wanted item.</p>
                            <Link href="/products/create" className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700">
                                <PlusCircle className="w-4 h-4" /> Create First Listing
                            </Link>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {listings.map((item) => (
                                <div key={item.id} className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition">
                                    <div className="flex items-center gap-4 min-w-0">
                                        <div className="h-16 w-20 rounded-xl bg-slate-100 overflow-hidden shrink-0">
                                            {item.images?.[0]?.image_path ? (
                                                <img src={item.images[0].image_path} alt={item.title} className="h-full w-full object-cover" />
                                            ) : (
                                                <div className="h-full w-full flex items-center justify-center text-slate-400 text-xs">No Photo</div>
                                            )}
                                        </div>
                                        <div className="min-w-0">
                                            <Link href={`/products/${item.slug}`} className="font-bold text-slate-900 hover:text-emerald-700 truncate block">
                                                {item.title}
                                            </Link>
                                            <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500">
                                                <span className="uppercase font-bold text-emerald-700">{item.listing_type}</span>
                                                <span>•</span>
                                                <span>{item.listing_type === 'giveaway' ? 'FREE' : `৳${Number(item.price).toLocaleString()}`}</span>
                                                <span>•</span>
                                                <span className={`rounded-full px-2 py-0.5 font-semibold capitalize ${
                                                    item.status === 'available' ? 'bg-emerald-50 text-emerald-700'
                                                    : item.status === 'reserved' ? 'bg-amber-50 text-amber-700'
                                                    : 'bg-slate-100 text-slate-600'
                                                }`}>
                                                    {item.status}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                                        <Link href={`/products/${item.slug}`} className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100" title="View">
                                            <ExternalLink className="w-4 h-4" />
                                        </Link>
                                        {item.status === 'available' && (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => router.post(`/products/${item.id}/bump`, {}, { preserveScroll: true })}
                                                    className="p-2 rounded-xl border border-slate-200 text-[#6537EB] hover:bg-[#6537EB]/10"
                                                    title="Bump to Top"
                                                >
                                                    <ArrowUpCircle className="w-4 h-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => router.post(`/products/${item.id}/mark-sold`, {}, { preserveScroll: true })}
                                                    className="p-2 rounded-xl border border-slate-200 text-emerald-600 hover:bg-emerald-50"
                                                    title="Mark as Sold"
                                                >
                                                    <CheckCircle2 className="w-4 h-4" />
                                                </button>
                                            </>
                                        )}
                                        {['sold', 'closed', 'exchanged'].includes(item.status) && (
                                            <button
                                                type="button"
                                                onClick={() => router.post(`/products/${item.id}/relist`, {}, { preserveScroll: true })}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-emerald-200 bg-emerald-50 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                                                title="Relist Item"
                                            >
                                                <RotateCcw className="w-3.5 h-3.5" /> Relist
                                            </button>
                                        )}
                                        {['available', 'closed'].includes(item.status) && (
                                            <>
                                                <Link href={`/products/${item.id}/edit`} className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700" title="Edit">
                                                    <Edit3 className="w-4 h-4" />
                                                </Link>
                                                <button type="button" onClick={() => handleDelete(item)} className="p-2 rounded-xl border border-slate-200 text-rose-600 hover:bg-rose-50" title="Delete">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
