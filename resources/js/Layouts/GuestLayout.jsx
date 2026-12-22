import { Link } from '@inertiajs/react';
import { ShieldCheck, BookOpen, Home, Repeat, Sparkles } from 'lucide-react';
import FlashToast from '@/Components/FlashToast';
import InstallAppBanner from '@/Components/InstallAppBanner';

export default function GuestLayout({ children }) {
    return (
        <div className="min-h-screen bg-[#F8F9FB] lg:bg-white text-[#333333] relative overflow-x-hidden flex flex-col">
            <FlashToast />
            <InstallAppBanner />

            {/* Ambient Blobs */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-20 -left-20 h-80 w-80 rounded-full bg-[#6537EB] opacity-[0.07] blur-3xl" />
                <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-[#FA5A39] opacity-[0.07] blur-3xl" />
            </div>

            {/* Desktop Top Bar (Mobile uses centered App Branding directly above Auth Card!) */}
            <header className="hidden lg:block relative z-10 glass-nav-unx">
                <div className="max-w-7xl mx-auto px-8 h-[70px] flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#6537EB] via-[#B033DB] to-[#FA5A39] text-white font-display font-black text-xs shadow-md">
                            BX
                        </div>
                        <span className="font-display text-2xl font-extrabold text-gradient-unx">BAUETExchange</span>
                    </Link>
                    <div className="flex items-center gap-3">
                        <Link href="/login" className="text-sm font-semibold text-[#333333] hover:text-[#6537EB]">Sign In</Link>
                        <Link href="/register" className="btn-unx-primary px-5 py-2 text-sm font-bold">Join BAUET Free</Link>
                    </div>
                </div>
            </header>

            <div className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                {/* Mobile Native App Welcome Header */}
                <div className="lg:hidden text-center pt-2">
                    <Link href="/" className="inline-flex flex-col items-center">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6537EB] via-[#B033DB] to-[#FA5A39] text-white font-display font-black text-2xl shadow-[0_12px_30px_rgba(101,55,235,0.3)] mb-3">
                            BX
                        </div>
                        <div className="font-display text-2xl font-extrabold text-gradient-unx">BAUETExchange</div>
                        <div className="text-xs font-semibold text-[#FA5A39] mt-0.5">Sell, Shop &amp; Swap on Campus</div>
                    </Link>
                </div>

                {/* Desktop Left Hero Showcase */}
                <div className="hidden lg:block lg:col-span-6 space-y-5">
                    <div className="inline-flex items-center gap-2 rounded-full bg-[#6537EB]/10 px-4 py-1.5 text-xs font-bold text-[#6537EB]">
                        <ShieldCheck className="w-4 h-4" /> Exclusively for Verified @bauet.ac.bd Students
                    </div>
                    <h1 className="font-display text-5xl font-extrabold tracking-tight leading-[1.15] text-[#333333]">
                        The Ultimate <span className="text-gradient-unx">BAUET Campus Marketplace</span>
                    </h1>
                    <p className="font-display text-2xl font-semibold text-[#FA5A39]">
                        Sell, Shop, and Swap on Campus.
                    </p>
                    <p className="text-base text-[#666666] leading-relaxed max-w-xl">
                        Buy unused textbooks, swap engineering gear, claim free giveaways, and pay safely via bKash, Nagad, Bank/Card, or Cash on Meetup.
                    </p>
                    <div className="pt-2 flex flex-wrap gap-3">
                        <div className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-md border border-slate-100 text-xs font-bold">
                            <BookOpen className="w-4 h-4 text-[#6537EB]" /> Save up to 70% on textbooks
                        </div>
                        <div className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-md border border-slate-100 text-xs font-bold">
                            <Home className="w-4 h-4 text-[#FA5A39]" /> Hall &amp; dorm essentials
                        </div>
                        <div className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-md border border-slate-100 text-xs font-bold">
                            <Repeat className="w-4 h-4 text-[#B033DB]" /> Dual-confirmed swaps
                        </div>
                    </div>
                    <div className="pt-3 flex items-center gap-10">
                        <div>
                            <div className="font-display text-3xl font-extrabold text-[#FA5A39]">8 Depts</div>
                            <div className="text-xs text-[#666666]">Verified BAUET Community</div>
                        </div>
                        <div>
                            <div className="font-display text-3xl font-extrabold text-[#6537EB] inline-flex items-center gap-1">
                                100% <Sparkles className="w-5 h-5" />
                            </div>
                            <div className="text-xs text-[#666666]">Students Only</div>
                        </div>
                    </div>
                </div>

                {/* Auth Card */}
                <div className="lg:col-span-6 flex justify-center lg:justify-end">
                    <div className="w-full max-w-md">{children}</div>
                </div>
            </div>
        </div>
    );
}
