import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import BrandLogo from '@/Components/BrandLogo';

const SPLASH_KEY = 'bauet_splash_shown_v4';

export default function SplashIntro() {
    const [show, setShow] = useState(false);
    const [isDark, setIsDark] = useState(false);
    const [lang, setLang] = useState('en');

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const alreadyShown = sessionStorage.getItem(SPLASH_KEY);
        if (alreadyShown) return;

        setIsDark(localStorage.getItem('bx_theme') === 'dark');
        setLang(localStorage.getItem('bx_lang') === 'bn' ? 'bn' : 'en');
        setShow(true);
        sessionStorage.setItem(SPLASH_KEY, '1');

        const timer = setTimeout(() => setShow(false), 1850);
        return () => clearTimeout(timer);
    }, []);

    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 1.04 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className={`fixed inset-0 z-[100] flex flex-col items-center justify-center px-6 overflow-hidden select-none ${
                        isDark
                            ? 'bg-gradient-to-br from-[#0F0B1E] via-[#171130] to-[#0E1E1A]'
                            : 'bg-gradient-to-br from-[#F7F8FC] via-[#FFFFFF] to-[#F3F8F6]'
                    }`}
                >
                    {/* Subtle Studio Ambient Glow */}
                    <motion.div
                        initial={{ scale: 0.7, opacity: 0 }}
                        animate={{ scale: 1.1, opacity: isDark ? 0.32 : 0.14 }}
                        transition={{ duration: 1.1, ease: 'easeOut' }}
                        className="pointer-events-none absolute h-[420px] w-[420px] rounded-full bg-gradient-to-tr from-[#6537EB] via-[#10B981] to-[#FA5A39] blur-[110px]"
                    />

                    {/* Outer Studio Circle Frame + Animated Brand Emblem (Daily Bite Inspired) */}
                    <div className="relative flex flex-col items-center justify-center">
                        <div className="relative flex items-center justify-center">
                            <svg
                                viewBox="0 0 260 260"
                                className="w-[230px] h-[230px] sm:w-[270px] sm:h-[270px] pointer-events-none"
                                fill="none"
                            >
                                <motion.circle
                                    cx="130"
                                    cy="130"
                                    r="122"
                                    stroke={isDark ? 'rgba(255,255,255,0.16)' : 'rgba(101,55,235,0.16)'}
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    initial={{ pathLength: 0, rotate: -100 }}
                                    animate={{ pathLength: 1, rotate: 0 }}
                                    transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                                    style={{ originX: '130px', originY: '130px' }}
                                />
                            </svg>

                            {/* Centered Sculpted Animated Emblem */}
                            <div className="absolute inset-0 flex items-center justify-center">
                                <BrandLogo variant="icon" size="xl" darkSurface={isDark} animateLoop />
                            </div>
                        </div>

                        {/* Kinetic Brand Wordmark */}
                        <motion.div
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.42, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                            className="mt-5 text-center"
                        >
                            <div className="font-display text-3xl sm:text-4xl font-black tracking-tight">
                                <span className={isDark ? 'text-white' : 'text-[#2B1B5A]'}>BAUET</span>
                                <span className="text-gradient-unx">Exchange</span>
                            </div>

                            {/* Spaced Minimal Tagline */}
                            <motion.p
                                initial={{ opacity: 0, letterSpacing: '0.32em' }}
                                animate={{ opacity: 1, letterSpacing: lang === 'bn' ? '0.02em' : '0.24em' }}
                                transition={{ delay: 0.65, duration: 0.5 }}
                                className={`mt-2.5 text-[11px] sm:text-xs font-bold uppercase ${
                                    isDark ? 'text-white/75' : 'text-[#4B5563]'
                                }`}
                            >
                                {lang === 'bn'
                                    ? 'কেনা • বেচা • বদল • প্রতিদিন ক্যাম্পাসে'
                                    : 'BUY • SELL • SWAP • EVERY DAY'}
                            </motion.p>

                            {/* Domain Pill Badge */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.85, duration: 0.35 }}
                                className={`mt-3.5 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold ${
                                    isDark
                                        ? 'bg-white/8 border-white/15 text-white/85'
                                        : 'bg-white/90 border-slate-200/90 text-[#4B5563] shadow-xs'
                                }`}
                            >
                                <span className="h-2 w-2 rounded-full bg-[#FA5A39]" />
                                bauet-campus-marketplace.vercel.app
                            </motion.div>
                        </motion.div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
