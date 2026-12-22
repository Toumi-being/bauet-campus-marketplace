import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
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
    { key: '', label: 'All Listings', Icon: Sparkles },
    { key: 'sell', label: 'For Sale', Icon: Tag },
    { key: 'exchange', label: 'Swap / Exchange', Icon: Repeat },
    { key: 'giveaway', label: 'Free Giveaways', Icon: Gift },
    { key: 'wanted', label: 'Wanted', Icon: SearchCheck },
];

export default function Index({ products, categories = [], filters = {}, typeCounts = {} }) {
    const [minPrice, setMinPrice] = useState(filters.min_price || '');
    const [maxPrice, setMaxPrice] = useState(filters.max_price || '');
    const [showFilters, setShowFilters] = useState(false);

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

    return (
        <AppLayout searchInitial={filters.q || ''}>
            <Head title="BAUET Campus Marketplace" />

            {/* UniExchange-style Airy Hero Header (Compact on Mobile) */}
            <section className="bg-[#F8F9FA] border-b border-slate-200/70">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-9 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-[#6537EB]/10 px-3 py-1 text-[11px] sm:text-xs font-bold text-[#6537EB] mb-2">
                            Verified BAUET Campus • Qadirabad Cantonment
                        </div>
                        <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#333333]">
                            Campus <span className="text-gradient-unx">Marketplace</span>
                        </h1>
                        <p className="mt-1 text-xs sm:text-base text-[#666666] max-w-2xl">
                            <span className="font-semibold text-[#FA5A39]">Sell, Shop, and Swap on Campus.</span> Textbooks, gadgets, lab gear, free giveaways &amp; wanted items.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 sm:flex items-center gap-2.5 sm:gap-3 shrink-0">
                        <Link
                            href="/products/create"
                            className="btn-unx-primary inline-flex items-center justify-center gap-1.5 px-4 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-bold"
                        >
                            <Plus className="w-4 h-4" /> Post Item
                        </Link>
                        <Link
                            href="/requests"
                            className="btn-unx-secondary inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-bold"
                        >
                            <Repeat className="w-4 h-4" /> My Requests
                        </Link>
                    </div>
                </div>
            </section>

            <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-7">
                {/* UniExchange Category Tiles (Horizontal Swipe on Mobile, 8-Col Grid on Desktop) */}
                <div className="mb-5 sm:mb-6">
                    <div className="flex items-center justify-between mb-2.5">
                        <h2 className="font-display text-xs sm:text-sm font-bold uppercase tracking-wider text-[#666666]">
                            Browse by Category
                        </h2>
                        {filters.category && (
                            <button
                                type="button"
                                onClick={() => applyFilter({ category: '' })}
                                className="text-xs font-bold text-[#6537EB] hover:underline"
                            >
                                Show All
                            </button>
                        )}
                    </div>
                    <div className="flex sm:grid sm:grid-cols-4 lg:grid-cols-8 gap-2.5 sm:gap-3 overflow-x-auto no-scrollbar pb-1">
                        {categories.map((cat) => {
                            const IconComp = ICON_MAP[cat.icon] || Package;
                            const active = filters.category === cat.slug;
                            return (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => applyFilter({ category: active ? '' : cat.slug })}
                                    className={`cat-tile-unx group flex flex-col items-center justify-center text-center px-3 py-3 sm:py-4 min-w-[96px] sm:min-w-0 shrink-0 ${active ? 'active' : ''}`}
                                >
                                    <IconComp className={`w-5 h-5 sm:w-6 sm:h-6 mb-1.5 sm:mb-2 transition ${active ? 'text-white' : 'text-[#6537EB] group-hover:text-white'}`} />
                                    <span className={`text-[11px] sm:text-xs font-bold leading-tight line-clamp-2 ${active ? 'text-white' : 'text-[#333333] group-hover:text-white'}`}>
                                        {cat.name}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Listing Type Pills + Filter & Sort Bar */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                        {TABS.map(({ key, label, Icon }) => {
                            const active = (filters.type || '') === key;
                            const count = key === '' ? typeCounts.all : typeCounts[key];
                            return (
                                <button
                                    key={key || 'all'}
                                    type="button"
                                    onClick={() => applyFilter({ type: key })}
                                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold whitespace-nowrap transition ${
                                        active
                                            ? 'bg-gradient-unx-purple text-white shadow-md shadow-[#6537EB]/25'
                                            : 'bg-[#F8F9FA] border border-slate-200 text-[#333333] hover:border-[#6537EB]/40 hover:text-[#6537EB]'
                                    }`}
                                >
                                    <Icon className="w-3.5 h-3.5" />
                                    {label}
                                    <span className={`rounded-full px-2 py-0.5 text-[11px] ${active ? 'bg-white/20 text-white' : 'bg-white text-[#666666]'}`}>
                                        {count ?? 0}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={() => setShowFilters((v) => !v)}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition ${
                                showFilters
                                    ? 'border-[#6537EB] bg-[#6537EB]/10 text-[#6537EB]'
                                    : 'border-slate-200 bg-white text-[#333333] hover:border-[#6537EB]/40'
                            }`}
                        >
                            <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
                        </button>

                        <select
                            value={filters.sort || 'newest'}
                            onChange={(e) => applyFilter({ sort: e.target.value })}
                            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#333333] focus:border-[#6537EB] focus:outline-none"
                        >
                            <option value="newest">Newest First</option>
                            <option value="price_asc">Price: Low to High</option>
                            <option value="price_desc">Price: High to Low</option>
                            <option value="popular">Most Viewed</option>
                        </select>
                    </div>
                </div>

                {/* Expandable Filters */}
                {showFilters && (
                    <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-6 rounded-2xl bg-[#F8F9FA] border border-slate-200/80 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
                    >
                        <div>
                            <label className="block text-xs font-bold text-[#666666] mb-1">Condition</label>
                            <select
                                value={filters.condition || ''}
                                onChange={(e) => applyFilter({ condition: e.target.value })}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
                            >
                                <option value="">Any Condition</option>
                                <option value="new">Brand New</option>
                                <option value="like_new">Like New</option>
                                <option value="good">Good</option>
                                <option value="fair">Fair</option>
                                <option value="used">Used</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-[#666666] mb-1">Min Price (৳)</label>
                            <input
                                type="number"
                                min="0"
                                value={minPrice}
                                onChange={(e) => setMinPrice(e.target.value)}
                                placeholder="0"
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-[#666666] mb-1">Max Price (৳)</label>
                            <input
                                type="number"
                                min="0"
                                value={maxPrice}
                                onChange={(e) => setMaxPrice(e.target.value)}
                                placeholder="50000"
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                            />
                        </div>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => applyFilter({ min_price: minPrice, max_price: maxPrice })}
                                className="btn-unx-purple flex-1 py-2 text-xs font-bold"
                            >
                                Apply Filters
                            </button>
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#666666] hover:bg-slate-50"
                                title="Reset"
                            >
                                <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </motion.div>
                )}

                {/* Product Grid */}
                {products.data.length === 0 ? (
                    <div className="card-unx p-14 text-center">
                        <PackageOpen className="w-14 h-14 text-[#6537EB]/40 mx-auto mb-3" />
                        <h2 className="font-display text-xl font-extrabold text-[#333333]">No campus listings match right now</h2>
                        <p className="text-sm text-[#666666] mt-1 mb-6 max-w-md mx-auto">
                            Clear your filters or be the first BAUET student to post an item in this category!
                        </p>
                        <div className="flex items-center justify-center gap-3">
                            <button type="button" onClick={resetFilters} className="btn-unx-secondary px-5 py-2.5 text-xs font-bold">
                                Clear Filters
                            </button>
                            <Link href="/products/create" className="btn-unx-primary inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold">
                                <Plus className="w-4 h-4" /> Post Item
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
                            <div className="mt-10 flex items-center justify-center gap-2 flex-wrap">
                                {products.links.map((link, idx) => (
                                    <Link
                                        key={idx}
                                        href={link.url || '#'}
                                        preserveScroll
                                        className={`px-3.5 py-2 rounded-full text-xs font-bold transition ${
                                            link.active
                                                ? 'bg-gradient-unx-purple text-white shadow-sm'
                                                : link.url
                                                ? 'bg-white border border-slate-200 text-[#333333] hover:border-[#6537EB]'
                                                : 'bg-slate-100 text-slate-400 pointer-events-none'
                                        }`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        )}
                    </>
                )}

                {/* UniExchange-style Coral Gradient CTA Strip */}
                <section className="mt-14 rounded-3xl bg-gradient-unx-coral p-8 sm:p-10 text-white shadow-[0_15px_35px_rgba(232,72,82,0.28)] flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                            Have unused books, lab gear, or dorm items?
                        </h2>
                        <p className="mt-1.5 text-sm sm:text-base text-white/90 max-w-xl">
                            List them in under 60 seconds — sell for cash, swap with a classmate, or post a free giveaway to help BAUET juniors.
                        </p>
                    </div>
                    <Link
                        href="/products/create"
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-extrabold text-[#E84852] shadow-lg hover:scale-[1.02] transition shrink-0"
                    >
                        <Plus className="w-4 h-4" /> Start Selling Free
                    </Link>
                </section>
            </div>
        </AppLayout>
    );
}
