import { useState } from 'react';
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
    Home,
    Menu,
    X,
    ChevronDown,
    GraduationCap,
} from 'lucide-react';
import FlashToast from '@/Components/FlashToast';
import InstallAppBanner from '@/Components/InstallAppBanner';

export default function AppLayout({ children, searchInitial = '' }) {
    const { auth, counts } = usePage().props;
    const { url } = usePage();
    const user = auth?.user;
    const [search, setSearch] = useState(searchInitial);
    const [menuOpen, setMenuOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const handleSearch = (e) => {
        e.preventDefault();
        router.get('/marketplace', { q: search.trim() || undefined }, { preserveState: true });
    };

    const handleLogout = (e) => {
        e.preventDefault();
        router.post('/logout');
    };

    return (
        <div className="min-h-screen flex flex-col bg-white text-[#333333] pb-[calc(4.75rem+env(safe-area-inset-bottom))] md:pb-0 relative overflow-x-hidden">
            <FlashToast />
            <InstallAppBanner />

            {/* Subtle UniExchange Pastel Decorative Blobs */}
            <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
                <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#6537EB] opacity-[0.045] blur-3xl" />
                <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-[#FA5A39] opacity-[0.045] blur-3xl" />
                <div className="absolute bottom-10 left-1/4 h-72 w-72 rounded-full bg-[#FC7152] opacity-[0.04] blur-3xl" />
            </div>

            {/* Frosted Glass Sticky Navbar */}
            <header className="sticky top-0 z-40 glass-nav-unx">
                <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
                    <div className="flex h-16 sm:h-[70px] items-center justify-between gap-2.5 sm:gap-4">
                        {/* UniExchange-style Brand */}
                        <Link href="/marketplace" className="flex items-center gap-2 shrink-0">
                            <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-gradient-unx-purple text-white font-display font-extrabold text-xs tracking-tight shadow-md shadow-[#6537EB]/25">
                                BX
                            </div>
                            <div className="leading-none">
                                <span className="font-display text-lg sm:text-2xl font-extrabold tracking-tight text-gradient-unx">
                                    BAUETExchange
                                </span>
                            </div>
                        </Link>

                        {/* Search Bar */}
                        {user && (
                            <form onSubmit={handleSearch} className="flex-1 max-w-lg hidden sm:block">
                                <div className="relative">
                                    <Search className="w-4 h-4 text-[#6537EB] absolute left-4 top-1/2 -translate-y-1/2" />
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search textbooks, calculators, bicycles, hall items..."
                                        className="w-full rounded-full border border-slate-200 bg-[#F8F9FA] pl-11 pr-4 py-2 text-sm text-[#333333] placeholder:text-[#888888] focus:bg-white focus:border-[#6537EB] focus:outline-none focus:ring-2 focus:ring-[#6537EB]/15 transition"
                                    />
                                </div>
                            </form>
                        )}

                        {/* Desktop Nav Actions */}
                        {user ? (
                            <div className="hidden md:flex items-center gap-2">
                                <Link
                                    href="/marketplace?type=exchange"
                                    className="inline-flex items-center gap-1.5 rounded-full border border-[#FC7152] bg-white px-3.5 py-1.5 text-xs font-bold text-[#D34478] hover:bg-[#FFF5F2] transition"
                                >
                                    <Repeat className="w-3.5 h-3.5" />
                                    Swap
                                </Link>

                                <Link
                                    href="/products/create"
                                    className="btn-unx-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold"
                                >
                                    <Plus className="w-4 h-4" />
                                    Post Item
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
                                        <span className="max-w-[96px] truncate">{user.full_name}</span>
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
                                                <Link href="/requests" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#333333] hover:bg-[#F8F9FA]">
                                                    <Repeat className="w-4 h-4 text-[#6537EB]" /> Buy &amp; Exchange Requests
                                                </Link>
                                                <Link href="/transactions" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#333333] hover:bg-[#F8F9FA]">
                                                    <ShoppingBag className="w-4 h-4 text-[#FA5A39]" /> Campus Transactions
                                                </Link>
                                                <Link href="/profile/edit" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#333333] hover:bg-[#F8F9FA]">
                                                    <GraduationCap className="w-4 h-4 text-[#666666]" /> Edit Profile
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
                            </div>
                        ) : (
                            <div className="flex items-center gap-3">
                                <Link href="/login" className="text-sm font-semibold text-[#333333] hover:text-[#6537EB] transition">
                                    Log In
                                </Link>
                                <Link href="/register" className="btn-unx-primary px-5 py-2 text-sm font-bold">
                                    Join Free
                                </Link>
                            </div>
                        )}

                        {/* Mobile Quick Actions + Menu Button */}
                        {user && (
                            <div className="flex md:hidden items-center gap-1.5">
                                <Link
                                    href="/notifications"
                                    aria-label="Notifications"
                                    className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#6537EB]/8 text-[#6537EB]"
                                >
                                    <Bell className="w-4 h-4" />
                                    {counts?.notifications > 0 && (
                                        <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FA5A39] px-1 text-[10px] font-bold text-white">
                                            {counts.notifications > 9 ? '9+' : counts.notifications}
                                        </span>
                                    )}
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => setMenuOpen((v) => !v)}
                                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F8F9FA] text-[#333333]"
                                    aria-label="Toggle menu"
                                >
                                    {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Dedicated Mobile Search Row */}
                    {user && (
                        <form onSubmit={handleSearch} className="sm:hidden pb-2.5">
                            <div className="relative">
                                <Search className="w-4 h-4 text-[#6537EB] absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search books, calculators, bikes..."
                                    className="w-full rounded-full border border-slate-200 bg-[#F8F9FA] pl-10 pr-4 py-2 text-xs text-[#333333] placeholder:text-[#888888] focus:bg-white focus:border-[#6537EB] focus:outline-none"
                                />
                            </div>
                        </form>
                    )}
                </div>

                {/* Mobile Drawer */}
                {user && menuOpen && (
                    <div className="md:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-1 shadow-lg">
                        <form onSubmit={handleSearch} className="mb-2 sm:hidden">
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search campus items..."
                                className="w-full rounded-full border border-slate-200 bg-[#F8F9FA] px-4 py-2 text-sm"
                            />
                        </form>
                        <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-semibold text-[#333333] hover:bg-[#F8F9FA]">My Dashboard</Link>
                        <Link href="/requests" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-semibold text-[#333333] hover:bg-[#F8F9FA]">Buy &amp; Exchange Requests</Link>
                        <Link href="/transactions" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-semibold text-[#333333] hover:bg-[#F8F9FA]">Campus Transactions</Link>
                        <Link href="/notifications" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-semibold text-[#333333] hover:bg-[#F8F9FA]">Notifications {counts?.notifications > 0 ? `(${counts.notifications})` : ''}</Link>
                        <Link href="/profile/edit" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-semibold text-[#333333] hover:bg-[#F8F9FA]">Edit Profile</Link>
                        {user.role === 'admin' && (
                            <Link href="/admin" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-bold text-[#6537EB] hover:bg-[#6537EB]/10">Admin Console</Link>
                        )}
                        <button type="button" onClick={handleLogout} className="w-full text-left px-3 py-2 rounded-xl text-sm font-bold text-[#E84852] hover:bg-rose-50">
                            Sign Out
                        </button>
                    </div>
                )}
            </header>

            {/* Main Content */}
            <main className="flex-1">{children}</main>

            {/* UniExchange-style Dark Charcoal Footer (#1A1A1A) */}
            <footer className="mt-16 bg-[#1A1A1A] text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-white/10">
                        <div className="md:col-span-2">
                            <div className="flex items-center gap-2.5 mb-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-unx-purple text-white font-display font-extrabold text-xs">
                                    BX
                                </div>
                                <span className="font-display text-xl font-extrabold text-gradient-unx">BAUETExchange</span>
                            </div>
                            <p className="text-sm text-white/75 max-w-md leading-relaxed">
                                Sell, Shop, and Swap safely on campus. Exclusively built for verified students of Bangladesh Army University of Engineering &amp; Technology (BAUET), Qadirabad Cantonment, Natore.
                            </p>
                        </div>

                        <div>
                            <h4 className="font-display text-sm font-bold text-[#FC7152] uppercase tracking-wider mb-3">Marketplace</h4>
                            <ul className="space-y-2 text-sm text-white/70">
                                <li><Link href="/marketplace" className="hover:text-white transition">Browse All Items</Link></li>
                                <li><Link href="/marketplace?type=exchange" className="hover:text-white transition">Swap &amp; Exchange</Link></li>
                                <li><Link href="/marketplace?type=giveaway" className="hover:text-white transition">Free Giveaways</Link></li>
                                <li><Link href="/marketplace?type=wanted" className="hover:text-white transition">Wanted Posts</Link></li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="font-display text-sm font-bold text-[#FC7152] uppercase tracking-wider mb-3">Student Hub</h4>
                            <ul className="space-y-2 text-sm text-white/70">
                                <li><Link href="/products/create" className="hover:text-white transition">Post a Listing</Link></li>
                                <li><Link href="/requests" className="hover:text-white transition">Buy &amp; Swap Requests</Link></li>
                                <li><Link href="/transactions" className="hover:text-white transition">Campus Handoffs</Link></li>
                                <li><Link href="/dashboard" className="hover:text-white transition">Student Dashboard</Link></li>
                            </ul>
                        </div>
                    </div>

                    <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/60">
                        <span>© {new Date().getFullYear()} BAUETExchange — Verified Campus C2C Marketplace.</span>
                        <span>Offline campus meetups only • Verified @bauet.ac.bd students</span>
                    </div>
                </div>
            </footer>

            {/* UniExchange-style Mobile Bottom Tab Bar (Safe Area Ready) */}
            {user && (
                <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-2 pt-1.5 pb-[calc(0.45rem+env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
                    <div className="grid grid-cols-5 gap-1 text-[10px] font-bold">
                        <Link href="/marketplace" className={`flex flex-col items-center py-1 rounded-xl ${url.startsWith('/marketplace') ? 'text-[#6537EB] bg-[#6537EB]/8' : 'text-[#666666]'}`}>
                            <Home className="w-5 h-5 mb-0.5" />
                            Home
                        </Link>
                        <Link href="/products/create" className={`flex flex-col items-center py-1 rounded-xl ${url === '/products/create' ? 'text-[#FA5A39] bg-[#FA5A39]/10' : 'text-[#666666]'}`}>
                            <Plus className="w-5 h-5 mb-0.5" />
                            Sell
                        </Link>
                        <Link href="/messages" className={`relative flex flex-col items-center py-1 rounded-xl ${url.startsWith('/messages') ? 'text-[#6537EB] bg-[#6537EB]/8' : 'text-[#666666]'}`}>
                            <MessageSquare className="w-5 h-5 mb-0.5" />
                            {counts?.messages > 0 && <span className="absolute top-1 right-4 h-2 w-2 rounded-full bg-[#FA5A39]" />}
                            Messages
                        </Link>
                        <Link href="/favorites" className={`flex flex-col items-center py-1 rounded-xl ${url.startsWith('/favorites') ? 'text-[#6537EB] bg-[#6537EB]/8' : 'text-[#666666]'}`}>
                            <Heart className="w-5 h-5 mb-0.5" />
                            Wishlist
                        </Link>
                        <Link href="/dashboard" className={`relative flex flex-col items-center py-1 rounded-xl ${url.startsWith('/dashboard') ? 'text-[#6537EB] bg-[#6537EB]/8' : 'text-[#666666]'}`}>
                            <User className="w-5 h-5 mb-0.5" />
                            {counts?.notifications > 0 && <span className="absolute top-1 right-4 h-2 w-2 rounded-full bg-[#FA5A39]" />}
                            Profile
                        </Link>
                    </div>
                </nav>
            )}
        </div>
    );
}
