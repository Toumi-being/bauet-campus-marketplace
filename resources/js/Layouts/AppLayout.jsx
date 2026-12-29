import { useEffect, useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    Search,
    Plus,
    Heart,
    MessageSquare,
    Bell,
    User,
    LogOut,
    Shield,
    Repeat,
    ShoppingBag,
    ShoppingCart,
    Home,
    ChevronDown,
    GraduationCap,
    Menu,
    X,
    Moon,
    Sun,
    Languages,
    HelpCircle,
    ShieldCheck,
} from 'lucide-react';
import FlashToast from '@/Components/FlashToast';
import InstallAppBanner from '@/Components/InstallAppBanner';
import { useAppPreferences } from '@/lib/preferences';

export default function AppLayout({ children, searchInitial = '' }) {
    const { auth, counts } = usePage().props;
    const { url } = usePage();
    const user = auth?.user;
    const { dark, toggleDark, lang, toggleLang, t } = useAppPreferences();

    const [search, setSearch] = useState(searchInitial);
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggest, setShowSuggest] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const suggestTimer = useRef(null);

    useEffect(() => {
        const trimmed = search.trim();
        if (trimmed.length < 2) {
            setSuggestions([]);
            return;
        }
        clearTimeout(suggestTimer.current);
        suggestTimer.current = setTimeout(async () => {
            try {
                const res = await fetch(`/api/search-suggestions?q=${encodeURIComponent(trimmed)}`);
                if (res.ok) {
                    const data = await res.json();
                    setSuggestions(data.items || []);
                }
            } catch {
                // ignore transient network errors
            }
        }, 220);

        return () => clearTimeout(suggestTimer.current);
    }, [search]);

    const handleSearch = (e) => {
        e.preventDefault();
        setShowSuggest(false);
        router.get('/marketplace', { q: search.trim() || undefined }, { preserveState: true });
    };

    const handleLogout = (e) => {
        e.preventDefault();
        router.post('/logout');
    };

    const renderSuggestions = () =>
        showSuggest && suggestions.length > 0 ? (
            <div className="absolute left-0 right-0 mt-1.5 rounded-2xl bg-white border border-slate-200 shadow-2xl py-1.5 z-50 overflow-hidden">
                {suggestions.map((item) => (
                    <Link
                        key={item.id}
                        href={`/products/${item.slug}`}
                        onClick={() => setShowSuggest(false)}
                        className="flex items-center gap-3 px-3.5 py-2 hover:bg-slate-50 transition"
                    >
                        <div className="h-9 w-11 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                            {item.image && <img src={item.image} alt="" className="h-full w-full object-cover" />}
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-[#333333] truncate">{item.title}</div>
                            <div className="text-[11px] text-[#888888] truncate">{item.category}</div>
                        </div>
                        <span className="text-xs font-extrabold text-[#FA5A39] shrink-0">
                            {item.listing_type === 'giveaway'
                                ? 'FREE'
                                : item.listing_type === 'exchange'
                                ? 'Swap'
                                : `৳${Number(item.price || 0).toLocaleString()}`}
                        </span>
                    </Link>
                ))}
            </div>
        ) : null;

    return (
        <div className="min-h-screen flex flex-col bg-[#F8F9FB] md:bg-white text-[#333333] pb-[calc(5.2rem+env(safe-area-inset-bottom))] md:pb-0 relative overflow-x-hidden">
            <FlashToast />
            <InstallAppBanner />

            {/* Subtle Pastel Blobs (Desktop) */}
            <div className="hidden md:block pointer-events-none fixed inset-0 -z-10 overflow-hidden">
                <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#6537EB] opacity-[0.045] blur-3xl" />
                <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-[#FA5A39] opacity-[0.045] blur-3xl" />
            </div>

            {/* Native App Top Header */}
            <header className="sticky top-0 z-40 glass-nav-unx border-b border-slate-100">
                <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
                    <div className="flex h-14 sm:h-[68px] items-center justify-between gap-2.5 sm:gap-4">
                        {/* App Brand */}
                        <Link href="/marketplace" className="flex items-center gap-2 shrink-0">
                            <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#6537EB] via-[#B033DB] to-[#FA5A39] text-white font-display font-black text-xs tracking-tight shadow-md shadow-[#6537EB]/25">
                                BX
                            </div>
                            <div className="leading-tight">
                                <span className="font-display text-[17px] sm:text-xl font-extrabold tracking-tight text-gradient-unx block">
                                    BAUETExchange
                                </span>
                                <span className="md:hidden text-[10px] font-bold text-[#888888] block -mt-0.5">
                                    Campus App
                                </span>
                            </div>
                        </Link>

                        {/* Desktop Search Bar with Live Autocomplete (Available to Guests & Students!) */}
                        <form onSubmit={handleSearch} className="flex-1 max-w-lg hidden md:block relative">
                            <div className="relative">
                                <Search className="w-4 h-4 text-[#6537EB] absolute left-4 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    value={search}
                                    onFocus={() => setShowSuggest(true)}
                                    onBlur={() => setTimeout(() => setShowSuggest(false), 180)}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        setShowSuggest(true);
                                    }}
                                    placeholder={t('searchPlaceholder')}
                                    className="w-full rounded-full border border-slate-200 bg-[#F8F9FA] pl-11 pr-4 py-2 text-sm text-[#333333] placeholder:text-[#888888] focus:bg-white focus:border-[#6537EB] focus:outline-none focus:ring-2 focus:ring-[#6537EB]/15 transition"
                                />
                            </div>
                            {renderSuggestions()}
                        </form>

                        {/* Desktop Nav Actions */}
                        <div className="hidden md:flex items-center gap-1.5">
                            {/* Theme & Language Quick Toggles */}
                            <button
                                type="button"
                                onClick={toggleLang}
                                title="Switch Language (EN / বাংলা)"
                                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-extrabold text-[#333333] hover:border-[#6537EB]/40 transition"
                            >
                                <Languages className="w-3.5 h-3.5 text-[#6537EB]" />
                                {lang === 'en' ? 'বাং' : 'EN'}
                            </button>

                            <button
                                type="button"
                                onClick={toggleDark}
                                title={dark ? 'Light Mode' : 'Dark Mode'}
                                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#333333] hover:border-[#6537EB]/40 transition"
                            >
                                {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-[#6537EB]" />}
                            </button>

                            {user ? (
                                <>
                                    <Link
                                        href="/marketplace?type=exchange"
                                        className="inline-flex items-center gap-1.5 rounded-full border border-[#FC7152] bg-white px-3 py-1.5 text-xs font-bold text-[#D34478] hover:bg-[#FFF5F2] transition"
                                    >
                                        <Repeat className="w-3.5 h-3.5" /> {t('swap')}
                                    </Link>

                                    <Link
                                        href="/products/create"
                                        className="btn-unx-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold"
                                    >
                                        <Plus className="w-4 h-4" /> {t('postItem')}
                                    </Link>

                                    <Link
                                        href="/cart"
                                        title={t('cart')}
                                        className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#6537EB]/8 text-[#6537EB] hover:bg-[#6537EB] hover:text-white transition"
                                    >
                                        <ShoppingCart className="w-4 h-4" />
                                        {counts?.cart > 0 && (
                                            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FA5A39] px-1 text-[10px] font-bold text-white">
                                                {counts.cart > 9 ? '9+' : counts.cart}
                                            </span>
                                        )}
                                    </Link>

                                    <Link
                                        href="/favorites"
                                        title="Wishlist"
                                        className="flex h-9 w-9 items-center justify-center rounded-full bg-[#6537EB]/8 text-[#6537EB] hover:bg-[#6537EB] hover:text-white transition"
                                    >
                                        <Heart className="w-4 h-4" />
                                    </Link>

                                    <Link
                                        href="/messages"
                                        title="Messages"
                                        className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#6537EB]/8 text-[#6537EB] hover:bg-[#6537EB] hover:text-white transition"
                                    >
                                        <MessageSquare className="w-4 h-4" />
                                        {counts?.messages > 0 && (
                                            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FA5A39] px-1 text-[10px] font-bold text-white">
                                                {counts.messages > 9 ? '9+' : counts.messages}
                                            </span>
                                        )}
                                    </Link>

                                    <Link
                                        href="/notifications"
                                        title="Notifications"
                                        className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#6537EB]/8 text-[#6537EB] hover:bg-[#6537EB] hover:text-white transition"
                                    >
                                        <Bell className="w-4 h-4" />
                                        {counts?.notifications > 0 && (
                                            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FA5A39] px-1 text-[10px] font-bold text-white">
                                                {counts.notifications > 9 ? '9+' : counts.notifications}
                                            </span>
                                        )}
                                    </Link>

                                    {/* User Dropdown */}
                                    <div className="relative ml-1">
                                        <button
                                            type="button"
                                            onClick={() => setDropdownOpen((v) => !v)}
                                            className="flex items-center gap-2 rounded-full border border-slate-200 bg-white pl-1.5 pr-3 py-1 text-xs font-bold text-[#333333] hover:border-[#6537EB]/40 transition"
                                        >
                                            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-unx-purple text-white font-bold text-xs overflow-hidden">
                                                {user.avatar_path ? (
                                                    <img src={user.avatar_path} alt={user.full_name} className="h-full w-full object-cover" />
                                                ) : (
                                                    user.full_name?.slice(0, 2)?.toUpperCase()
                                                )}
                                            </div>
                                            <span className="max-w-[90px] truncate">{user.full_name}</span>
                                            <ChevronDown className="w-3.5 h-3.5 text-[#888888]" />
                                        </button>

                                        {dropdownOpen && (
                                            <>
                                                <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)} />
                                                <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-slate-100 shadow-[0_15px_40px_rgba(0,0,0,0.12)] py-2 z-20">
                                                    <div className="px-4 py-2.5 border-b border-slate-100">
                                                        <div className="text-sm font-bold text-[#333333] truncate">{user.full_name}</div>
                                                        <div className="text-xs text-[#666666] truncate">{user.email}</div>
                                                        <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#6537EB]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#6537EB]">
                                                            {user.department} • ID: {user.student_id}
                                                        </div>
                                                    </div>

                                                    <Link href="/dashboard" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#333333] hover:bg-[#F8F9FA]">
                                                        <User className="w-4 h-4 text-[#6537EB]" /> My Dashboard &amp; Listings
                                                    </Link>
                                                    <Link href="/cart" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#333333] hover:bg-[#F8F9FA]">
                                                        <ShoppingCart className="w-4 h-4 text-[#6537EB]" /> Campus Cart ({counts?.cart ?? 0})
                                                    </Link>
                                                    <Link href="/requests" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#333333] hover:bg-[#F8F9FA]">
                                                        <Repeat className="w-4 h-4 text-[#6537EB]" /> Buy &amp; Exchange Requests
                                                    </Link>
                                                    <Link href="/transactions" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#333333] hover:bg-[#F8F9FA]">
                                                        <ShoppingBag className="w-4 h-4 text-[#FA5A39]" /> Campus Transactions
                                                    </Link>
                                                    <Link href="/profile/edit" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#333333] hover:bg-[#F8F9FA]">
                                                        <GraduationCap className="w-4 h-4 text-[#666666]" /> Edit Profile
                                                    </Link>
                                                    <Link href="/help" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#333333] hover:bg-[#F8F9FA]">
                                                        <HelpCircle className="w-4 h-4 text-[#666666]" /> {t('help')}
                                                    </Link>

                                                    {user.role === 'admin' && (
                                                        <Link href="/admin" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2.5 px-4 py-2 text-sm font-bold text-[#6537EB] hover:bg-[#6537EB]/8">
                                                            <Shield className="w-4 h-4" /> Admin Console
                                                        </Link>
                                                    )}

                                                    <div className="my-1 border-t border-slate-100" />
                                                    <button
                                                        type="button"
                                                        onClick={handleLogout}
                                                        className="w-full flex items-center gap-2.5 px-4 py-2 text-sm font-semibold text-[#E84852] hover:bg-rose-50"
                                                    >
                                                        <LogOut className="w-4 h-4" /> Sign Out
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <Link href="/help" className="text-xs font-bold text-[#666666] hover:text-[#6537EB] px-2">
                                        {t('help')}
                                    </Link>
                                    <Link href="/login" className="text-xs sm:text-sm font-bold text-[#333333] hover:text-[#6537EB] px-2">
                                        Log In
                                    </Link>
                                    <Link href="/register" className="btn-unx-primary px-4 py-1.5 text-xs sm:text-sm font-bold">
                                        Join Free
                                    </Link>
                                </div>
                            )}
                        </div>

                        {/* Mobile App Top-Right Quick Icons */}
                        <div className="flex md:hidden items-center gap-1.5">
                            <button
                                type="button"
                                onClick={toggleDark}
                                aria-label="Toggle dark mode"
                                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-[#333333]"
                            >
                                {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-[#6537EB]" />}
                            </button>
                            {user ? (
                                <>
                                    <Link
                                        href="/cart"
                                        aria-label="Cart"
                                        className="relative flex h-8 w-8 items-center justify-center rounded-full bg-[#6537EB]/8 text-[#6537EB]"
                                    >
                                        <ShoppingCart className="w-4 h-4" />
                                        {counts?.cart > 0 && (
                                            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FA5A39] px-1 text-[9px] font-bold text-white">
                                                {counts.cart > 9 ? '9+' : counts.cart}
                                            </span>
                                        )}
                                    </Link>
                                    <Link
                                        href="/notifications"
                                        aria-label="Notifications"
                                        className="relative flex h-8 w-8 items-center justify-center rounded-full bg-[#6537EB]/8 text-[#6537EB]"
                                    >
                                        <Bell className="w-4 h-4" />
                                        {counts?.notifications > 0 && (
                                            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FA5A39] px-1 text-[9px] font-bold text-white">
                                                {counts.notifications > 9 ? '9+' : counts.notifications}
                                            </span>
                                        )}
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => setMenuOpen((v) => !v)}
                                        className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-[#333333]"
                                        aria-label="More options"
                                    >
                                        {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                                    </button>
                                </>
                            ) : (
                                <div className="flex items-center gap-1.5">
                                    <Link href="/login" className="text-xs font-bold text-[#333333] px-2">Log In</Link>
                                    <Link href="/register" className="btn-unx-primary px-3 py-1.5 text-xs font-bold">Join</Link>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Native Mobile Search Pill with Autocomplete */}
                    <form onSubmit={handleSearch} className="md:hidden pb-2.5 relative">
                        <div className="relative">
                            <Search className="w-4 h-4 text-[#6537EB] absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                value={search}
                                onFocus={() => setShowSuggest(true)}
                                onBlur={() => setTimeout(() => setShowSuggest(false), 180)}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setShowSuggest(true);
                                }}
                                placeholder={t('searchMobile')}
                                className="w-full rounded-2xl border border-slate-200/80 bg-[#F3F4F8] pl-10 pr-4 py-2 text-xs font-medium text-[#333333] placeholder:text-[#888888] focus:bg-white focus:border-[#6537EB] focus:outline-none"
                            />
                        </div>
                        {renderSuggestions()}
                    </form>
                </div>

                {/* Mobile Quick Action Sheet */}
                {user && menuOpen && (
                    <div className="md:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-1 shadow-xl rounded-b-3xl">
                        <div className="px-3 py-2 mb-1 rounded-2xl bg-[#F8F9FA] flex items-center justify-between">
                            <div>
                                <div className="text-xs font-extrabold text-[#333333]">{user.full_name}</div>
                                <div className="text-[11px] text-[#666666]">{user.department} • {user.student_id}</div>
                            </div>
                            <button
                                type="button"
                                onClick={toggleLang}
                                className="rounded-full bg-[#6537EB]/10 px-2.5 py-1 text-[10px] font-bold text-[#6537EB]"
                            >
                                {lang === 'en' ? 'বাংলা' : 'English'}
                            </button>
                        </div>
                        <Link href="/favorites" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-[#333333] hover:bg-[#F8F9FA]">
                            <Heart className="w-4 h-4 text-[#FA5A39]" /> Saved Wishlist
                        </Link>
                        <Link href="/transactions" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-[#333333] hover:bg-[#F8F9FA]">
                            <ShoppingBag className="w-4 h-4 text-[#FA5A39]" /> Campus Transactions &amp; Payments
                        </Link>
                        <Link href="/profile/edit" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-[#333333] hover:bg-[#F8F9FA]">
                            <GraduationCap className="w-4 h-4 text-[#6537EB]" /> Edit Student Profile
                        </Link>
                        <Link href="/help" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-[#333333] hover:bg-[#F8F9FA]">
                            <HelpCircle className="w-4 h-4 text-[#6537EB]" /> {t('help')} &amp; {t('safety')}
                        </Link>
                        {user.role === 'admin' && (
                            <Link href="/admin" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-bold text-[#6537EB] bg-[#6537EB]/8">
                                <Shield className="w-4 h-4" /> Open Admin Console
                            </Link>
                        )}
                        <button type="button" onClick={handleLogout} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-bold text-[#E84852] hover:bg-rose-50">
                            <LogOut className="w-4 h-4" /> Sign Out
                        </button>
                    </div>
                )}
            </header>

            {/* Main App Viewport */}
            <main className="flex-1">{children}</main>

            {/* Desktop Footer Only */}
            <footer className="hidden md:block mt-16 bg-[#1A1A1A] text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                    <div className="flex items-center justify-between gap-6 pb-6 border-b border-white/10">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-unx-purple text-white font-display font-extrabold text-xs">
                                BX
                            </div>
                            <span className="font-display text-lg font-extrabold text-gradient-unx">BAUETExchange</span>
                        </div>
                        <div className="flex items-center gap-5 text-xs font-semibold text-white/75 flex-wrap">
                            <Link href="/marketplace" className="hover:text-white">{t('marketplace')}</Link>
                            <Link href="/cart" className="hover:text-white">{t('cart')}</Link>
                            <Link href="/requests" className="hover:text-white">{t('requests')}</Link>
                            <Link href="/transactions" className="hover:text-white">Transactions</Link>
                            <Link href="/help" className="hover:text-white">{t('help')}</Link>
                            <Link href="/safety" className="hover:text-white inline-flex items-center gap-1">
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> {t('safety')}
                            </Link>
                            <Link href="/about" className="hover:text-white">About</Link>
                        </div>
                    </div>
                    <div className="pt-5 flex items-center justify-between text-xs text-white/55">
                        <span>© {new Date().getFullYear()} BAUETExchange — Verified Campus C2C App.</span>
                        <span>BAUET, Qadirabad Cantonment, Natore</span>
                    </div>
                </div>
            </footer>

            {/* Native Mobile App Bottom Navigation Bar */}
            {user && (
                <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200/80 px-2 pt-1.5 pb-[calc(0.45rem+env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(15,23,42,0.08)]">
                    <div className="grid grid-cols-5 items-end gap-1 text-[10px] font-bold">
                        <Link
                            href="/marketplace"
                            className={`flex flex-col items-center py-1 rounded-xl transition active:scale-95 ${
                                url.startsWith('/marketplace') ? 'text-[#6537EB]' : 'text-[#888888]'
                            }`}
                        >
                            <Home className="w-5 h-5 mb-0.5" />
                            <span>{t('home')}</span>
                            {url.startsWith('/marketplace') && <span className="mt-0.5 h-1 w-4 rounded-full bg-[#6537EB]" />}
                        </Link>

                        <Link
                            href="/requests"
                            className={`flex flex-col items-center py-1 rounded-xl transition active:scale-95 ${
                                url.startsWith('/requests') ? 'text-[#6537EB]' : 'text-[#888888]'
                            }`}
                        >
                            <Repeat className="w-5 h-5 mb-0.5" />
                            <span>{t('requests')}</span>
                            {url.startsWith('/requests') && <span className="mt-0.5 h-1 w-4 rounded-full bg-[#6537EB]" />}
                        </Link>

                        <Link
                            href="/products/create"
                            className="flex flex-col items-center -mt-6 active:scale-95 transition"
                        >
                            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6537EB] via-[#B033DB] to-[#FA5A39] text-white shadow-[0_8px_22px_rgba(101,55,235,0.42)] ring-4 ring-white">
                                <Plus className="w-6 h-6 stroke-[2.6]" />
                            </span>
                            <span className="mt-1 text-[10px] font-extrabold text-[#FA5A39]">{t('sell')}</span>
                        </Link>

                        <Link
                            href="/messages"
                            className={`relative flex flex-col items-center py-1 rounded-xl transition active:scale-95 ${
                                url.startsWith('/messages') ? 'text-[#6537EB]' : 'text-[#888888]'
                            }`}
                        >
                            <MessageSquare className="w-5 h-5 mb-0.5" />
                            {counts?.messages > 0 && (
                                <span className="absolute top-0.5 right-3.5 h-2 w-2 rounded-full bg-[#FA5A39] ring-2 ring-white" />
                            )}
                            <span>{t('inbox')}</span>
                            {url.startsWith('/messages') && <span className="mt-0.5 h-1 w-4 rounded-full bg-[#6537EB]" />}
                        </Link>

                        <Link
                            href="/dashboard"
                            className={`flex flex-col items-center py-1 rounded-xl transition active:scale-95 ${
                                url.startsWith('/dashboard') ? 'text-[#6537EB]' : 'text-[#888888]'
                            }`}
                        >
                            <User className="w-5 h-5 mb-0.5" />
                            <span>{t('account')}</span>
                            {url.startsWith('/dashboard') && <span className="mt-0.5 h-1 w-4 rounded-full bg-[#6537EB]" />}
                        </Link>
                    </div>
                </nav>
            )}
        </div>
    );
}
