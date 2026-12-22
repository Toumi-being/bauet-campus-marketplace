import { Link } from '@inertiajs/react';
import { ShieldCheck, BookOpen, Home, Repeat, Sparkles } from 'lucide-react';
import FlashToast from '@/Components/FlashToast';
import InstallAppBanner from '@/Components/InstallAppBanner';

export default function GuestLayout({ children }) {
    return (
        <div className="min-h-screen bg-white text-[#333333] relative overflow-hidden flex flex-col">
            <FlashToast />
            <InstallAppBanner />

            {/* Subtle Pastel Background Shapes (UniExchange style) */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-20 -left-20 h-96 w-96 rounded-full bg-[#6537EB] opacity-[0.06] blur-3xl" />
                <div className="absolute top-1/4 right-0 h-96 w-96 rounded-full bg-[#FA5A39] opacity-[0.06] blur-3xl" />
                <div className="absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-[#B033DB] opacity-[0.05] blur-3xl" />
            </div>

            {/* Clean Frosted Top Bar */}
            <header className="relative z-10 glass-nav-unx">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[70px] flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-unx-purple text-white font-display font-extrabold text-xs shadow-md shadow-[#6537EB]/25">
                            BX
                        </div>
                        <span className="font-display text-2xl font-extrabold text-gradient-unx">BAUETExchange</span>
                    </Link>
                    <div className="flex items-center gap-3">
                        <Link href="/login" className="text-sm font-semibold text-[#333333] hover:text-[#6537EB] transition">
                            Sign In
                        </Link>
                        <Link href="/register" className="btn-unx-primary px-5 py-2 text-xs sm:text-sm font-bold">
                            Join BAUET Free
                        </Link>
                    </div>
                </div>
            </header>

            {/* 2-Column UniExchange Hero + Auth Card */}
            <div className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                {/* Left Hero Copy */}
                <div className="lg:col-span-6 space-y-5">
                    <div className="inline-flex items-center gap-2 rounded-full bg-[#6537EB]/10 px-4 py-1.5 text-xs font-bold text-[#6537EB]">
                        <ShieldCheck className="w-4 h-4" /> Exclusively for Verified @bauet.ac.bd Students
                    </div>

                    <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.15] text-[#333333]">
                        The Ultimate <span className="text-gradient-unx">BAUET Campus Marketplace</span>
                    </h1>

                    <p className="font-display text-xl sm:text-2xl font-semibold text-[#FA5A39]">
                        Sell, Shop, and Swap on Campus.
                    </p>

                    <p className="text-base text-[#666666] leading-relaxed max-w-xl">
                        Connect with verified classmates across Qadirabad Cantonment to buy unused textbooks, swap engineering gear, claim free giveaways, and arrange safe offline meetups right on campus.
                    </p>

                    {/* Floating Info Badges (UniExchange signature) */}
                    <div className="pt-2 flex flex-wrap gap-3">
                        <div className="animate-float-slow inline-flex items-center gap-2.5 rounded-2xl bg-white px-4 py-3 shadow-[0_10px_30px_rgba(0,0,0,0.08)] border border-slate-100 text-xs font-bold text-[#333333]">
                            <BookOpen className="w-4 h-4 text-[#6537EB]" />
                            Save up to 70% on textbooks
                        </div>
                        <div className="inline-flex items-center gap-2.5 rounded-2xl bg-white px-4 py-3 shadow-[0_10px_30px_rgba(0,0,0,0.08)] border border-slate-100 text-xs font-bold text-[#333333]">
                            <Home className="w-4 h-4 text-[#FA5A39]" />
                            Find hall &amp; dorm essentials
                        </div>
                        <div className="inline-flex items-center gap-2.5 rounded-2xl bg-white px-4 py-3 shadow-[0_10px_30px_rgba(0,0,0,0.08)] border border-slate-100 text-xs font-bold text-[#333333]">
                            <Repeat className="w-4 h-4 text-[#B033DB]" />
                            Dual-confirmed item swaps
                        </div>
                    </div>

                    {/* UniExchange Inline Stats */}
                    <div className="pt-4 flex items-center gap-10">
                        <div>
                            <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#FA5A39]">8 Depts</div>
                            <div className="text-xs font-medium text-[#666666]">CSE, EEE, CE, ME, ICE, BBA, ENG &amp; LLB</div>
                        </div>
                        <div>
                            <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#6537EB] inline-flex items-center gap-1">
                                100% <Sparkles className="w-5 h-5" />
                            </div>
                            <div className="text-xs font-medium text-[#666666]">Verified BAUET Student Community</div>
                        </div>
                    </div>
                </div>

                {/* Right Auth Card */}
                <div className="lg:col-span-6 flex justify-center lg:justify-end">
                    <div className="w-full max-w-md">{children}</div>
                </div>
            </div>
        </div>
    );
}
