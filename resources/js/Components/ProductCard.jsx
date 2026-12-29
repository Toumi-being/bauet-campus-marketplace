import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { Heart, Repeat, Gift, SearchCheck, Tag, Star, Sparkles } from 'lucide-react';

const TYPE_META = {
    sell: { label: 'For Sale', cls: 'bg-[#FA5A39] text-white', Icon: Tag },
    exchange: { label: 'Swap', cls: 'bg-gradient-unx-purple text-white', Icon: Repeat },
    giveaway: { label: 'Free', cls: 'bg-[#FC7152] text-white', Icon: Gift },
    wanted: { label: 'Wanted', cls: 'bg-[#6537EB] text-white', Icon: SearchCheck },
};

const CONDITION_LABELS = {
    new: 'New',
    like_new: 'Like New',
    good: 'Good',
    fair: 'Fair',
    used: 'Used',
};

const STATUS_BADGE = {
    reserved: { label: 'Reserved', cls: 'bg-amber-100 text-amber-800' },
    sold: { label: 'Sold', cls: 'bg-slate-200 text-slate-700' },
    exchanged: { label: 'Swapped', cls: 'bg-purple-100 text-[#6537EB]' },
    closed: { label: 'Closed', cls: 'bg-slate-200 text-slate-600' },
    removed: { label: 'Removed', cls: 'bg-rose-100 text-rose-700' },
};

export default function ProductCard({ product, index = 0, showFavorite = true }) {
    const { auth } = usePage().props;
    const [imgFailed, setImgFailed] = useState(false);

    const typeInfo = TYPE_META[product.listing_type] || TYPE_META.sell;
    const TypeIcon = typeInfo.Icon;
    const primaryImage = !imgFailed ? product.images?.[0]?.image_path || null : null;
    const statusBadge = product.status !== 'available' ? STATUS_BADGE[product.status] : null;
    const initials = (product.seller?.full_name || 'BS')
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    const priceNum = Number(product.price || 0);
    const origNum = Number(product.original_price || 0);
    const discountPct =
        product.listing_type === 'sell' && origNum > priceNum && origNum > 0
            ? Math.round(((origNum - priceNum) / origNum) * 100)
            : 0;

    const handleToggleFavorite = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!auth?.user) {
            router.visit('/login');
            return;
        }
        router.post(`/favorites/${product.id}/toggle`, {}, { preserveScroll: true });
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: Math.min(index * 0.025, 0.15) }}
            className="card-unx group flex flex-col overflow-hidden active:scale-[0.98] transition-transform"
        >
            <Link href={`/products/${product.slug}`} className="flex flex-col flex-1">
                {/* Clean Photo Thumbnail */}
                <div className="relative aspect-[4/3] w-full bg-[#F8F9FA] overflow-hidden">
                    {primaryImage ? (
                        <img
                            src={primaryImage}
                            alt={product.title}
                            onError={() => setImgFailed(true)}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                        />
                    ) : (
                        <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#6537EB]/12 via-[#B033DB]/10 to-[#FA5A39]/12 text-[#6537EB]/65">
                            <TypeIcon className="w-10 h-10 mb-1.5" />
                            <span className="text-xs font-semibold text-[#666666]">BAUET Campus Item</span>
                        </div>
                    )}

                    {/* Type / Featured / Discount Badges */}
                    <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1">
                        {product.listing_type !== 'sell' && (
                            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-sm ${typeInfo.cls}`}>
                                <TypeIcon className="w-3 h-3" />
                                {typeInfo.label}
                            </span>
                        )}
                        {discountPct > 0 && (
                            <span className="inline-flex items-center rounded-full bg-emerald-600 text-white px-2 py-0.5 text-[10px] font-extrabold shadow-sm">
                                -{discountPct}%
                            </span>
                        )}
                        {product.is_featured && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-400 text-slate-900 px-2 py-0.5 text-[10px] font-extrabold shadow-sm">
                                <Sparkles className="w-2.5 h-2.5" /> Top
                            </span>
                        )}
                    </div>

                    {statusBadge && (
                        <span className={`absolute bottom-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${statusBadge.cls}`}>
                            {statusBadge.label}
                        </span>
                    )}
                </div>

                {/* Metadata Block */}
                <div className="flex flex-1 flex-col p-2.5 sm:p-3.5">
                    <div className="flex items-start justify-between gap-1.5 sm:gap-2">
                        <div className="min-w-0 flex-1">
                            <h3 className="text-xs sm:text-[15px] font-bold text-[#333333] truncate group-hover:text-[#6537EB] transition-colors">
                                {product.title}
                            </h3>
                            <div className="mt-0.5 flex items-baseline gap-1.5 flex-wrap">
                                {product.listing_type === 'giveaway' ? (
                                    <span className="font-display text-sm sm:text-base font-extrabold text-[#FA5A39]">FREE</span>
                                ) : product.listing_type === 'exchange' ? (
                                    <span className="font-display text-xs sm:text-sm font-extrabold text-[#6537EB]">Open to Swap</span>
                                ) : (
                                    <>
                                        <span className="font-display text-sm sm:text-base font-extrabold text-[#FA5A39]">
                                            ৳{priceNum.toLocaleString()}
                                        </span>
                                        {discountPct > 0 && (
                                            <span className="text-[11px] text-[#888888] line-through">
                                                ৳{origNum.toLocaleString()}
                                            </span>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>

                        <div
                            title={`${product.seller?.full_name || 'BAUET Student'} (${product.seller?.department || 'BAUET'})`}
                            className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full bg-[#6537EB]/12 text-[10px] sm:text-[11px] font-extrabold text-[#6537EB]"
                        >
                            {initials}
                        </div>
                    </div>

                    <div className="mt-2 pt-1.5 sm:mt-2.5 sm:pt-2 border-t border-slate-100 flex items-center justify-between gap-1.5">
                        <div className="min-w-0 flex items-center gap-1.5 text-[10px] sm:text-xs text-[#888888] truncate">
                            <span className="font-medium text-[#666666]">
                                {CONDITION_LABELS[product.item_condition] || product.item_condition}
                            </span>
                            {product.seller_rating ? (
                                <span className="inline-flex items-center gap-0.5 font-bold text-amber-600 shrink-0">
                                    <Star className="w-3 h-3 fill-current" />
                                    {product.seller_rating}
                                </span>
                            ) : (
                                <>
                                    <span>•</span>
                                    <span className="truncate">{product.category?.name || 'Campus'}</span>
                                </>
                            )}
                        </div>

                        {showFavorite && (
                            <button
                                type="button"
                                onClick={handleToggleFavorite}
                                aria-label={product.is_favorited ? 'Remove from wishlist' : 'Add to wishlist'}
                                className={`p-1 rounded-full transition shrink-0 ${
                                    product.is_favorited
                                        ? 'text-[#FA5A39]'
                                        : 'text-[#888888] hover:text-[#FA5A39]'
                                }`}
                            >
                                <Heart className={`w-4 h-4 ${product.is_favorited ? 'fill-current' : ''}`} />
                            </button>
                        )}
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}
