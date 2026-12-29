import { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
    SlidersHorizontal,
    Plus,
    Sparkles,
    Tag,
    Repeat,
    Gift,
    SearchCheck,
    RotateCcw,
    PackageOpen,
    BookOpen,
    Laptop,
    Cpu,
    Lamp,
    Bike,
    Shirt,
    Dumbbell,
    Music,
    Package,
    Megaphone,
    Flame,
    ArrowRight,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import ProductCard from '@/Components/ProductCard';

const ICON_MAP = {
    BookOpen,
    Laptop,
    Cpu,
    Lamp,
    Bike,
    Shirt,
    Dumbbell,
    Music,
    Package,
};

const TABS = [
    { key: '', label: 'All', Icon: Sparkles },
    { key: 'sell', label: 'For Sale', Icon: Tag },
    { key: 'exchange', label: 'Swap', Icon: Repeat },
    { key: 'giveaway', label: 'Free', Icon: Gift },
    { key: 'wanted', label: 'Wanted', Icon: SearchCheck },
];

export default function Index({
    products,
    featured = [],
    announcements = [],
    categories = [],
    departments = [],
    halls = [],
    filters = {},
    typeCounts = {},
}) {
    const { auth } = usePage().props;
    const user = auth?.user;
    const [minPrice, setMinPrice] = useState(filters.min_price || '');
    const [maxPrice, setMaxPrice] = useState(filters.max_price || '');
    const [showFilters, setShowFilters] = useState(
        Boolean(filters.department || filters.hall || filters.min_rating || filters.condition || filters.min_price || filters.max_price)
    );

    const applyFilter = (overrides) => {
        const next = { ...filters, ...overrides };
        Object.keys(next).forEach((k) => {
            if (next[k] === '' || next[k] === null || next[k] === undefined) delete next[k];
        });
        router.get('/marketplace', next, { preserveState: true, preserveScroll: true });
    };

    const resetFilters = () => {
        setMinPrice('');
        setMaxPrice('');
        router.get('/marketplace');
    };

    const hasActiveFilters = Boolean(
        filters.q || filters.type || filters.category || filters.condition || filters.department || filters.hall || filters.min_rating || filters.min_price || filters.max_price
    );

    return (
        <AppLayout searchInitial={filters.q || ''}>
            <Head title="BAUETExchange Marketplace" />

            {/* Desktop Compact Header Banner */}
            <section className="hidden md:block bg-[#F8F9FA] border-b border-slate-200/70">
                <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6 flex items-center justify-between gap-6">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-[#6537EB]/10 px-3 py-1 text-xs font-bold text-[#6537EB] mb-2">
                            Verified BAUET Campus • Qadirabad Cantonment
                        </div>
                        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#333333]">
                            Campus <span className="text-gradient-unx">Marketplace</span>
                        </h1>
                    </div>
                    <div className="flex items-center gap-3">
                        {user ? (
                            <>
                                <Link href="/products/create" className="btn-unx-primary inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-bold">
                                    <Plus className="w-4 h-4" /> Post Item
                                </Link>
                                <Link href="/requests" className="btn-unx-secondary inline-flex items-center gap-1.5 px-5 py-2 text-sm font-bold">
                                    <Repeat className="w-4 h-4" /> Requests
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link href="/register" className="btn-unx-primary inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-bold">
                                    Join with @bauet.ac.bd <ArrowRight className="w-4 h-4" />
                                </Link>
                                <Link href="/login" className="btn-unx-secondary inline-flex items-center gap-1.5 px-5 py-2 text-sm font-bold">
                                    Sign In
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </section>

            <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3.5 pb-6 md:py-7">
                {/* Campus Announcements / Promo Banner */}
                {announcements.length > 0 && (
                    <div className="mb-4 space-y-2">
                        {announcements.map((ann) => (
                            <div
                                key={ann.id}
                                className={`rounded-2xl px-4 py-3 flex items-start sm:items-center gap-3 text-xs sm:text-sm border ${
                                    ann.type === 'promo'
                                        ? 'bg-gradient-to-r from-[#6537EB]/10 via-[#B033DB]/10 to-[#FA5A39]/10 border-[#6537EB]/20 text-[#333333]'
                                        : ann.type === 'warning'
                                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                                        : 'bg-sky-50 border-sky-200 text-sky-900'
                                }`}
                            >
                                <Megaphone className="w-4 h-4 text-[#6537EB] shrink-0 mt-0.5 sm:mt-0" />
                                <div className="flex-1">
                                    <span className="font-extrabold mr-1.5">{ann.title}:</span>
                                    <span>{ann.message}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Guest Browse Banner */}
                {!user && (
                    <div className="mb-4 rounded-2xl bg-[#6537EB]/8 border border-[#6537EB]/20 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <p className="text-xs sm:text-sm font-medium text-[#333333]">
                            Browsing as guest — sign in with your <strong className="text-[#6537EB]">@bauet.ac.bd</strong> account to buy, swap, chat, or post listings.
                        </p>
                        <div className="flex items-center gap-2 shrink-0">
                            <Link href="/login" className="rounded-full bg-white border border-slate-200 px-3.5 py-1.5 text-xs font-bold text-[#333333]">
                                Sign In
                            </Link>
                            <Link href="/register" className="btn-unx-primary px-3.5 py-1.5 text-xs font-bold">
                                Join Free
                            </Link>
                        </div>
                    </div>
                )}

                {/* Categories Strip */}
                <div className="mb-4 md:mb-6">
                    <div className="flex items-center justify-between mb-2 px-0.5">
                        <h2 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#666666]">
                            Categories
                        </h2>
                        {filters.category && (
                            <button
                                type="button"
                                onClick={() => applyFilter({ category: '' })}
                                className="text-xs font-bold text-[#6537EB]"
                            >
                                Clear
                            </button>
                        )}
                    </div>
                    <div className="flex md:grid md:grid-cols-4 lg:grid-cols-8 gap-2.5 overflow-x-auto no-scrollbar pb-1">
                        {categories.map((cat) => {
                            const IconComp = ICON_MAP[cat.icon] || Package;
                            const active = filters.category === cat.slug;
                            return (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => applyFilter({ category: active ? '' : cat.slug })}
                                    className={`flex flex-col items-center justify-center text-center rounded-2xl px-2.5 py-2.5 md:py-3.5 min-w-[78px] md:min-w-0 shrink-0 transition active:scale-95 ${
                                        active
                                            ? 'bg-gradient-unx-purple text-white shadow-md shadow-[#6537EB]/25'
                                            : 'bg-white border border-slate-100 text-[#333333] shadow-xs hover:border-[#6537EB]/35'
                                    }`}
                                >
                                    <span className={`flex h-9 w-9 items-center justify-center rounded-xl mb-1.5 ${
                                        active ? 'bg-white/20 text-white' : 'bg-[#6537EB]/8 text-[#6537EB]'
                                    }`}>
                                        <IconComp className="w-4 h-4 md:w-5 md:h-5" />
                                    </span>
                                    <span className={`text-[10px] md:text-xs font-bold leading-tight line-clamp-1 ${active ? 'text-white' : 'text-[#333333]'}`}>
                                        {cat.name.split(' ')[0]}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Trending / Featured Campus Deals (when no active search/filter) */}
                {!hasActiveFilters && featured.length > 0 && (
                    <div className="mb-6">
                        <div className="flex items-center gap-1.5 mb-2.5 px-0.5">
                            <Flame className="w-4 h-4 text-[#FA5A39]" />
                            <h2 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#666666]">
                                Trending on Campus
                            </h2>
                        </div>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                            {featured.map((item, i) => (
                                <ProductCard key={`feat-${item.id}`} product={item} index={i} showFavorite={false} />
                            ))}
                        </div>
                    </div>
                )}

                {/* App Filter Chips + Filter Toggle */}
                <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 flex-1">
                        {TABS.map(({ key, label, Icon }) => {
                            const active = (filters.type || '') === key;
                            const count = key === '' ? typeCounts.all : typeCounts[key];
                            return (
                                <button
                                    key={key || 'all'}
                                    type="button"
                                    onClick={() => applyFilter({ type: key })}
                                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] sm:text-xs font-bold whitespace-nowrap transition active:scale-95 ${
                                        active
                                            ? 'bg-gradient-unx-purple text-white shadow-sm'
                                            : 'bg-white border border-slate-200/80 text-[#333333]'
                                    }`}
                                >
                                    <Icon className="w-3 h-3" />
                                    {label}
                                    <span className={`text-[10px] ${active ? 'text-white/80' : 'text-[#888888]'}`}>
                                        {count ?? 0}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowFilters((v) => !v)}
                        aria-label="Filter listings"
                        className={`flex h-8 w-8 sm:w-auto sm:px-3.5 items-center justify-center gap-1.5 rounded-full border text-xs font-bold shrink-0 transition active:scale-95 ${
                            showFilters
                                ? 'border-[#6537EB] bg-[#6537EB] text-white'
                                : 'border-slate-200 bg-white text-[#6537EB]'
                        }`}
                    >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Filter</span>
                    </button>
                </div>

                {/* Expanded E-Commerce Filter Sheet (Sort, Condition, Department, Hall, Seller Rating, Price Range) */}
                {showFilters && (
                    <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm p-3.5 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 items-end"
                    >
                        <div>
                            <label className="block text-[11px] font-bold text-[#666666] mb-1">Sort</label>
                            <select
                                value={filters.sort || 'newest'}
                                onChange={(e) => applyFilter({ sort: e.target.value })}
                                className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-2.5 py-2 text-xs font-semibold"
                            >
                                <option value="newest">Newest</option>
                                <option value="price_asc">Lowest Price</option>
                                <option value="price_desc">Highest Price</option>
                                <option value="popular">Most Viewed</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold text-[#666666] mb-1">Condition</label>
                            <select
                                value={filters.condition || ''}
                                onChange={(e) => applyFilter({ condition: e.target.value })}
                                className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-2.5 py-2 text-xs font-semibold"
                            >
                                <option value="">Any</option>
                                <option value="new">Brand New</option>
                                <option value="like_new">Like New</option>
                                <option value="good">Good</option>
                                <option value="fair">Fair</option>
                                <option value="used">Used</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold text-[#666666] mb-1">Department</label>
                            <select
                                value={filters.department || ''}
                                onChange={(e) => applyFilter({ department: e.target.value })}
                                className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-2.5 py-2 text-xs font-semibold"
                            >
                                <option value="">All Depts</option>
                                {departments.map((d) => (
                                    <option key={d} value={d}>{d}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold text-[#666666] mb-1">Hall / Spot</label>
                            <select
                                value={filters.hall || ''}
                                onChange={(e) => applyFilter({ hall: e.target.value })}
                                className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-2.5 py-2 text-xs font-semibold"
                            >
                                <option value="">Any Spot</option>
                                {halls.map((h) => (
                                    <option key={h} value={h}>{h}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold text-[#666666] mb-1">Seller Rating</label>
                            <select
                                value={filters.min_rating || ''}
                                onChange={(e) => applyFilter({ min_rating: e.target.value })}
                                className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-2.5 py-2 text-xs font-semibold"
                            >
                                <option value="">Any Rating</option>
                                <option value="4">4★ &amp; up</option>
                                <option value="3">3★ &amp; up</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold text-[#666666] mb-1">Min ৳</label>
                            <input
                                type="number"
                                min="0"
                                value={minPrice}
                                onChange={(e) => setMinPrice(e.target.value)}
                                placeholder="0"
                                className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-2.5 py-2 text-xs"
                            />
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold text-[#666666] mb-1">Max ৳</label>
                            <input
                                type="number"
                                min="0"
                                value={maxPrice}
                                onChange={(e) => setMaxPrice(e.target.value)}
                                placeholder="50000"
                                className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-2.5 py-2 text-xs"
                            />
                        </div>
                        <div className="col-span-2 sm:col-span-1 flex gap-1.5">
                            <button
                                type="button"
                                onClick={() => applyFilter({ min_price: minPrice, max_price: maxPrice })}
                                className="btn-unx-purple flex-1 py-2 text-xs font-bold"
                            >
                                Apply
                            </button>
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-[#666666]"
                                title="Reset"
                            >
                                <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </motion.div>
                )}

                {/* Product Feed */}
                {products.data.length === 0 ? (
                    <div className="card-unx p-10 text-center">
                        <PackageOpen className="w-12 h-12 text-[#6537EB]/40 mx-auto mb-3" />
                        <h2 className="font-display text-lg font-extrabold text-[#333333]">No items found</h2>
                        <p className="text-xs text-[#666666] mt-1 mb-5">
                            Try clearing filters or post the first listing in this category.
                        </p>
                        <div className="flex items-center justify-center gap-2.5">
                            <button type="button" onClick={resetFilters} className="btn-unx-secondary px-4 py-2 text-xs font-bold">
                                Reset
                            </button>
                            <Link href="/products/create" className="btn-unx-primary inline-flex items-center gap-1 px-4 py-2 text-xs font-bold">
                                <Plus className="w-3.5 h-3.5" /> Post Item
                            </Link>
                        </div>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                            {products.data.map((product, index) => (
                                <ProductCard key={product.id} product={product} index={index} />
                            ))}
                        </div>

                        {products.last_page > 1 && (
                            <div className="mt-8 flex items-center justify-center gap-1.5 flex-wrap">
                                {products.links.map((link, idx) => (
                                    <Link
                                        key={idx}
                                        href={link.url || '#'}
                                        preserveScroll
                                        className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                                            link.active
                                                ? 'bg-gradient-unx-purple text-white shadow-sm'
                                                : link.url
                                                ? 'bg-white border border-slate-200 text-[#333333]'
                                                : 'bg-slate-100 text-slate-400 pointer-events-none'
                                        }`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>
        </AppLayout>
    );
}
