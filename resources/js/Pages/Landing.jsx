import { Head, Link, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
    BookOpen,
    Home,
    Repeat,
    ShieldCheck,
    MessageSquare,
    Gift,
    SearchCheck,
    MapPin,
    Star,
    ArrowRight,
    Sparkles,
    CheckCircle2,
    Laptop,
    Cpu,
    Lamp,
    Bike,
    Shirt,
    Dumbbell,
    Music,
    Package,
    Heart,
} from 'lucide-react';
import FlashToast from '@/Components/FlashToast';
import InstallAppBanner from '@/Components/InstallAppBanner';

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

const STEPS = [
    {
        num: '1',
        emoji: '🎓',
        title: 'Verify @bauet.ac.bd',
        desc: 'Sign up with your official BAUET student email and Student ID to join the verified campus-only community.',
    },
    {
        num: '2',
        emoji: '📸',
        title: 'List, Browse or Swap',
        desc: 'Post unused textbooks, gadgets, or dorm gear in 60 seconds — sell, propose an exchange, or share a free giveaway.',
    },
    {
        num: '3',
        emoji: '🤝',
        title: 'Meet Safely on Campus',
        desc: 'Chat in-app, meet at Central Library, Cafeteria, or Hall Gates, confirm handoff together, and leave a verified rating.',
    },
];

const FEATURES = [
    {
        emoji: '🛡️',
        title: '100% Verified BAUET Students',
        desc: 'Every account is gated by official @bauet.ac.bd email verification and Student ID checks — zero outsiders or scammers.',
    },
    {
        emoji: '🔁',
        title: 'Atomic Buy & Dual-Confirmed Swaps',
        desc: 'Accepting a request immediately reserves the item and prevents double-booking. Exchanges complete only when both students confirm.',
    },
    {
        emoji: '🎁',
        title: 'Free Giveaways & Wanted Posts',
        desc: 'Pass down semester notes and lab coats for free, or post a Wanted request when you need a specific book or calculator.',
    },
    {
        emoji: '💬',
        title: 'Direct Campus Messaging',
        desc: 'Negotiate prices and coordinate meetup spots inside the built-in inbox without sharing personal social links.',
    },
    {
        emoji: '⭐',
        title: 'Verified Transaction Reviews',
        desc: 'Only students who actually completed a campus handoff can rate each other, building genuine trust across departments.',
    },
    {
        emoji: '🏛️',
        title: 'Campus Moderation & Safety',
        desc: 'Report suspicious listings in one tap. BAUET moderators review complaints, remove bad posts, and keep the community clean.',
    },
];

const TESTIMONIALS = [
    {
        quote: 'Sold my 2nd-semester Engineering Drawing board and bought a ClassWiz calculator right outside the Central Library in one day!',
        name: 'Tanvir Ahmed',
        meta: 'CSE • 14th Batch',
        initials: 'TA',
    },
    {
        quote: 'Swapped my old Arduino kit for a Data Structures textbook without spending a single taka. Super smooth dual-confirmation!',
        name: 'Nusrat Jahan',
        meta: 'EEE • 15th Batch',
        initials: 'NJ',
    },
    {
        quote: 'Got a study lamp and semester lecture sheets from a senior via Free Giveaways. Every BAUET fresher needs this platform.',
        name: 'Rafiqul Islam',
        meta: 'CE • 16th Batch',
        initials: 'RI',
    },
];

export default function Landing({ stats = {}, categories = [], previewProducts = [] }) {
    const user = usePage().props.auth?.user;

    return (
        <div className="min-h-screen bg-white text-[#333333] relative overflow-x-hidden">
            <Head title="The Ultimate BAUET Campus Marketplace" />
            <FlashToast />
            <InstallAppBanner />

            {/* Subtle UniExchange Floating Pastel Shapes */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
                <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-[#6537EB] opacity-[0.05] blur-3xl" />
                <div className="absolute top-1/3 -right-24 h-[420px] w-[420px] rounded-full bg-[#FA5A39] opacity-[0.05] blur-3xl" />
                <div className="absolute bottom-20 left-1/4 h-80 w-80 rounded-full bg-[#FC7152] opacity-[0.045] blur-3xl" />
            </div>

            {/* Frosted Glass Sticky Navbar */}
            <header className="sticky top-0 z-40 glass-nav-unx">
                <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-2">
                    <Link href="/" className="flex items-center gap-2 shrink-0">
                        <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-gradient-unx-purple text-white font-display font-extrabold text-xs shadow-md shadow-[#6537EB]/25">
                            BX
                        </div>
                        <span className="font-display text-lg sm:text-2xl font-extrabold text-gradient-unx">
                            BAUETExchange
                        </span>
                    </Link>

                    <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#333333]">
                        <a href="#how-it-works" className="hover:text-[#6537EB] transition">How It Works</a>
                        <a href="#features" className="hover:text-[#6537EB] transition">Features</a>
                        <a href="#categories" className="hover:text-[#6537EB] transition">Categories</a>
                        <a href="#reviews" className="hover:text-[#6537EB] transition">Students</a>
                    </nav>

                    <div className="flex items-center gap-3">
                        {user ? (
                            <Link
                                href="/marketplace"
                                className="btn-unx-primary inline-flex items-center gap-1.5 px-5 py-2.5 text-xs sm:text-sm font-bold"
                            >
                                Open Marketplace <ArrowRight className="w-4 h-4" />
                            </Link>
                        ) : (
                            <>
                                <Link href="/login" className="text-sm font-semibold text-[#333333] hover:text-[#6537EB] transition">
                                    Log In
                                </Link>
                                <Link href="/register" className="btn-unx-primary px-5 py-2.5 text-xs sm:text-sm font-bold">
                                    Join Free
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            {/* HERO SECTION (UniExchange 2-column with mobile-first polish) */}
            <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-14 sm:pt-14 sm:pb-20 lg:pt-20 lg:pb-28">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
                    {/* Left Column */}
                    <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        className="lg:col-span-6 text-center lg:text-left"
                    >
                        <h1 className="font-display text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.15] text-[#333333]">
                            The Ultimate{' '}
                            <span className="text-gradient-unx">BAUET Campus Marketplace</span>
                        </h1>

                        <p className="mt-3 sm:mt-4 font-display text-lg sm:text-2xl font-semibold text-[#FA5A39]">
                            Sell, Shop, and Swap on Campus.
                        </p>

                        <p className="mt-3 sm:mt-4 text-sm sm:text-lg text-[#666666] leading-relaxed max-w-xl mx-auto lg:mx-0">
                            Built exclusively for Bangladesh Army University of Engineering &amp; Technology (BAUET) students. Buy textbooks, trade gadgets, share free giveaways, and meet safely inside Qadirabad Cantonment.
                        </p>

                        <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 sm:gap-4">
                            <Link
                                href={user ? '/marketplace' : '/register'}
                                className="btn-unx-primary inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm sm:text-base font-bold"
                            >
                                {user ? 'Browse Marketplace' : 'Join with @bauet.ac.bd'}
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                            <Link
                                href={user ? '/products/create' : '/login'}
                                className="btn-unx-secondary inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm sm:text-base font-bold"
                            >
                                {user ? 'Post an Item' : 'Student Sign In'}
                            </Link>
                        </div>

                        {/* Inline App Stats (3-col mobile grid) */}
                        <div className="mt-8 sm:mt-10 grid grid-cols-3 gap-3 sm:flex sm:items-center sm:gap-12 justify-center lg:justify-start">
                            <div>
                                <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#FA5A39]">
                                    {stats.departments || 8}
                                </div>
                                <div className="text-[11px] sm:text-sm text-[#666666] font-medium">Departments</div>
                            </div>
                            <div>
                                <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#FA5A39]">
                                    {stats.activeListings ?? 0}+
                                </div>
                                <div className="text-[11px] sm:text-sm text-[#666666] font-medium">Live Items</div>
                            </div>
                            <div>
                                <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#FA5A39]">
                                    100%
                                </div>
                                <div className="text-[11px] sm:text-sm text-[#666666] font-medium">Verified IDs</div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Right Column: Tilted 3D Phone Mockup + Floating Badges */}
                    <div className="lg:col-span-6 relative flex items-center justify-center pt-2 lg:pt-0">
                        {/* Floating Badge Top-Right */}
                        <div className="hidden sm:flex animate-float-slow absolute -top-3 right-0 lg:right-2 z-20 items-center gap-2.5 rounded-2xl bg-white px-4 py-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.1)] border border-slate-100 text-xs font-bold text-[#333333]">
                            <span className="text-lg">📚</span>
                            <span>Save up to 70% on textbooks</span>
                        </div>

                        {/* Floating Badge Bottom-Left */}
                        <div className="hidden sm:flex absolute -bottom-3 left-0 lg:left-2 z-20 items-center gap-2.5 rounded-2xl bg-white px-4 py-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.1)] border border-slate-100 text-xs font-bold text-[#333333]">
                            <span className="text-lg">🏠</span>
                            <span>Find hall &amp; dorm essentials</span>
                        </div>

                        {/* 3D Phone Frame Previewing Live In-App Marketplace */}
                        <div className="relative w-[268px] sm:w-[305px] rounded-[36px] bg-[#111111] p-2.5 sm:p-3 shadow-[0_25px_60px_rgba(101,55,235,0.22)] transform lg:-rotate-2 hover:rotate-0 transition-transform duration-500">
                            <div className="mx-auto w-24 h-5 bg-[#111111] rounded-b-2xl absolute top-2.5 left-1/2 -translate-x-1/2 z-10" />
                            <div className="rounded-[28px] bg-white overflow-hidden pt-6 pb-3 px-3.5">
                                {/* Mini App Header */}
                                <div className="flex items-center justify-between mb-3">
                                    <div>
                                        <div className="font-display text-xs font-extrabold text-gradient-unx">BAUETExchange</div>
                                        <div className="font-display text-sm font-extrabold text-[#333333]">Marketplace</div>
                                    </div>
                                    <span className="rounded-full border border-[#FC7152] px-2.5 py-0.5 text-[10px] font-bold text-[#D34478]">
                                        ⇄ Swap
                                    </span>
                                </div>

                                {/* Mini Category Row */}
                                <div className="grid grid-cols-4 gap-1.5 mb-3">
                                    {[
                                        { label: 'Books', Icon: BookOpen },
                                        { label: 'Tech', Icon: Laptop },
                                        { label: 'Lab', Icon: Cpu },
                                        { label: 'Dorm', Icon: Lamp },
                                    ].map(({ label, Icon }) => (
                                        <div key={label} className="rounded-xl bg-[#F8F9FA] py-2 flex flex-col items-center">
                                            <Icon className="w-3.5 h-3.5 text-[#6537EB] mb-0.5" />
                                            <span className="text-[9px] font-bold text-[#333333]">{label}</span>
                                        </div>
                                    ))}
                                </div>

                                {/* Mini 2-Col Listing Grid (real DB items or preview cards) */}
                                <div className="grid grid-cols-2 gap-2">
                                    {(previewProducts.length > 0
                                        ? previewProducts.slice(0, 4)
                                        : [
                                              { id: 1, title: 'Casio fx-991EX', price: 1450, item_condition: 'Like New', listing_type: 'sell', initials: 'TA' },
                                              { id: 2, title: 'Arduino Uno Kit', price: 0, item_condition: 'Good', listing_type: 'exchange', initials: 'NJ' },
                                              { id: 3, title: 'DSA Textbook', price: 350, item_condition: 'Good', listing_type: 'sell', initials: 'RI' },
                                              { id: 4, title: 'LED Study Lamp', price: 0, item_condition: 'Like New', listing_type: 'giveaway', initials: 'MH' },
                                          ]
                                    ).map((item) => (
                                        <div key={item.id} className="rounded-xl border border-slate-100 bg-white shadow-sm overflow-hidden">
                                            <div className="h-20 bg-gradient-to-br from-[#6537EB]/12 via-[#B033DB]/8 to-[#FA5A39]/12 flex items-center justify-center overflow-hidden">
                                                {item.images?.[0]?.image_path ? (
                                                    <img src={item.images[0].image_path} alt={item.title} className="h-full w-full object-cover" />
                                                ) : (
                                                    <Sparkles className="w-5 h-5 text-[#6537EB]/50" />
                                                )}
                                            </div>
                                            <div className="p-2">
                                                <div className="text-[11px] font-bold text-[#333333] truncate">{item.title}</div>
                                                <div className="flex items-center justify-between mt-0.5">
                                                    <span className="text-[11px] font-extrabold text-[#FA5A39]">
                                                        {item.listing_type === 'giveaway'
                                                            ? 'FREE'
                                                            : item.listing_type === 'exchange'
                                                            ? 'Swap'
                                                            : `৳${Number(item.price || 0).toLocaleString()}`}
                                                    </span>
                                                    <Heart className="w-3 h-3 text-[#888888]" />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Mini Bottom Tab Bar */}
                                <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-around text-[9px] font-bold text-[#888888]">
                                    <span className="text-[#6537EB]">Home</span>
                                    <span>Sell</span>
                                    <span>Chat</span>
                                    <span>Saved</span>
                                    <span>Profile</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* HOW IT WORKS (Desktop Showcase — hidden on mobile so mobile stays crisp & app-like) */}
            <section id="how-it-works" className="hidden md:block relative z-10 bg-[#F8F9FA] py-20 border-y border-slate-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-2xl mx-auto mb-14">
                        <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#333333]">
                            How <span className="text-gradient-unx">BAUETExchange</span> Works
                        </h2>
                        <p className="mt-3 text-base text-[#666666]">
                            Three simple steps to buy, sell, exchange, or give away items with verified BAUET classmates.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {STEPS.map((s) => (
                            <div key={s.num} className="card-unx relative pt-10 pb-8 px-6 text-center">
                                <div className="absolute -top-5 left-1/2 -translate-x-1/2 h-10 w-10 rounded-full bg-gradient-unx-coral text-white font-display font-extrabold text-base flex items-center justify-center shadow-md shadow-[#FA5A39]/30">
                                    {s.num}
                                </div>
                                <div className="text-4xl mb-4">{s.emoji}</div>
                                <h3 className="font-display text-xl font-bold text-[#FA5A39] mb-2">{s.title}</h3>
                                <p className="text-sm text-[#666666] leading-relaxed">{s.desc}</p>
                            </div>
                        ))}
                    </div>

                    {/* Purple-tinted University Note Banner (UniExchange signature) */}
                    <div className="mt-10 rounded-2xl bg-[#6537EB]/10 px-6 py-4 text-center text-sm font-semibold text-[#6537EB] flex items-center justify-center gap-2 flex-wrap">
                        <ShieldCheck className="w-5 h-5 shrink-0" />
                        <span>
                            Exclusively for verified <strong>@bauet.ac.bd</strong> students across all 8 departments at Qadirabad Cantonment, Natore.
                        </span>
                    </div>
                </div>
            </section>

            {/* WHY CHOOSE (Desktop Showcase) */}
            <section id="features" className="hidden md:block relative z-10 py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-2xl mx-auto mb-14">
                        <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#333333]">
                            Why Choose <span className="text-gradient-unx">BAUETExchange</span>?
                        </h2>
                        <p className="mt-3 text-base text-[#666666]">
                            Designed around real campus safety, atomic reservations, and effortless student-to-student trading.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                        {FEATURES.map((f) => (
                            <div key={f.title} className="card-unx feature-bar-top p-7">
                                <div className="text-4xl mb-4">{f.emoji}</div>
                                <h3 className="font-display text-xl font-bold text-[#FA5A39] mb-2">{f.title}</h3>
                                <p className="text-sm text-[#666666] leading-relaxed">{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* WHAT CAN YOU EXCHANGE? (Desktop Showcase) */}
            <section id="categories" className="hidden md:block relative z-10 bg-[#F8F9FA] py-20 border-y border-slate-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-2xl mx-auto mb-12">
                        <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#333333]">
                            What Can You <span className="text-gradient-unx">Exchange?</span>
                        </h2>
                        <p className="mt-3 text-base text-[#666666]">
                            From semester textbooks and Arduino kits to bicycles and hall furniture — everything students need.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                        {categories.map((cat) => {
                            const IconComp = ICON_MAP[cat.icon] || Package;
                            return (
                                <Link
                                    key={cat.id}
                                    href={user ? `/marketplace?category=${cat.slug}` : '/register'}
                                    className="cat-tile-unx group flex flex-col items-center justify-center text-center px-5 py-7"
                                >
                                    <IconComp className="w-9 h-9 text-[#6537EB] group-hover:text-white mb-3 transition" />
                                    <span className="font-display text-base font-bold text-[#333333] group-hover:text-white transition">
                                        {cat.name}
                                    </span>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* TESTIMONIALS (Desktop Showcase) */}
            <section id="reviews" className="hidden md:block relative z-10 py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-2xl mx-auto mb-12">
                        <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#333333]">
                            What <span className="text-gradient-unx">BAUET Students</span> Say
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
                        {TESTIMONIALS.map((t) => (
                            <div key={t.name} className="card-unx p-7 flex flex-col justify-between">
                                <div>
                                    <div className="flex gap-1 text-[#FA5A39] mb-3">
                                        {[1, 2, 3, 4, 5].map((n) => <Star key={n} className="w-4 h-4 fill-current" />)}
                                    </div>
                                    <p className="text-sm text-[#666666] leading-relaxed italic">"{t.quote}"</p>
                                </div>
                                <div className="mt-6 flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-full bg-gradient-unx-purple text-white font-bold text-xs flex items-center justify-center">
                                        {t.initials}
                                    </div>
                                    <div>
                                        <div className="text-sm font-bold text-[#333333]">{t.name}</div>
                                        <div className="text-xs text-[#888888]">{t.meta}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CORAL CTA BANNER (Desktop Showcase) */}
            <section className="hidden md:block relative z-10 bg-gradient-unx-coral text-white py-20">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
                    <h2 className="font-display text-3xl sm:text-4xl font-extrabold">
                        Ready to Start Exchanging on Campus?
                    </h2>
                    <p className="mt-3 text-base sm:text-lg text-white/90 max-w-2xl mx-auto">
                        Join verified BAUET students buying, selling, swapping, and giving away items right inside Qadirabad Cantonment.
                    </p>
                    <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                        <Link
                            href={user ? '/marketplace' : '/register'}
                            className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-sm sm:text-base font-extrabold text-[#E84852] shadow-xl hover:scale-[1.03] transition"
                        >
                            {user ? 'Enter BAUET Marketplace' : 'Create Free Student Account'}
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* DARK CHARCOAL FOOTER (Desktop Only) */}
            <footer className="hidden md:block relative z-10 bg-[#1A1A1A] text-white py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-white/10">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-unx-purple text-white font-display font-extrabold text-xs">
                                BX
                            </div>
                            <span className="font-display text-xl font-extrabold text-gradient-unx">BAUETExchange</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-6 text-sm text-white/70">
                            <Link href="/login" className="hover:text-white transition">Sign In</Link>
                            <Link href="/register" className="hover:text-white transition">Register</Link>
                            <Link href="/marketplace" className="hover:text-white transition">Marketplace</Link>
                            <Link href="/dashboard" className="hover:text-white transition">Dashboard</Link>
                        </div>
                    </div>
                    <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/60">
                        <span>© {new Date().getFullYear()} BAUETExchange — Exclusive Student C2C Marketplace.</span>
                        <span>Bangladesh Army University of Engineering &amp; Technology (BAUET), Qadirabad Cantonment</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
