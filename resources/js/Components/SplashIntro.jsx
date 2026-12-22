import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const SPLASH_KEY = 'bauet_splash_shown_v1';

export default function SplashIntro() {
    const [show, setShow] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const alreadyShown = sessionStorage.getItem(SPLASH_KEY);
        if (alreadyShown) return;

        setShow(true);
        sessionStorage.setItem(SPLASH_KEY, '1');

        const timer = setTimeout(() => setShow(false), 1350);
        return () => clearTimeout(timer);
    }, []);

    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 1.04 }}
                    transition={{ duration: 0.35, ease: 'easeInOut' }}
                    className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white px-6 overflow-hidden"
                >
                    {/* Soft ambient radial glows */}
                    <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#6537EB]/15 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#FA5A39]/15 blur-3xl" />

                    {/* Animated Logo Mark with Pulse Ring */}
                    <div className="relative flex items-center justify-center">
                        <motion.div
                            initial={{ scale: 0.7, opacity: 0.6 }}
                            animate={{ scale: [0.9, 1.55], opacity: [0.55, 0] }}
                            transition={{ duration: 1.1, repeat: Infinity, ease: 'easeOut' }}
                            className="absolute h-24 w-24 rounded-3xl bg-gradient-unx-purple"
                        />
                        <motion.div
                            initial={{ scale: 0.4, rotate: -14, opacity: 0 }}
                            animate={{ scale: 1, rotate: 0, opacity: 1 }}
                            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                            className="relative flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-[#6537EB] via-[#B033DB] to-[#FA5A39] text-white shadow-[0_20px_50px_rgba(101,55,235,0.35)]"
                        >
                            <span className="font-display text-4xl font-black tracking-tighter">BX</span>
                        </motion.div>
                    </div>

                    {/* Brand Wordmark Reveal */}
                    <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.22, duration: 0.4, ease: 'easeOut' }}
                        className="mt-6 text-center"
                    >
                        <div className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-gradient-unx">
                            BAUETExchange
                        </div>
                        <div className="mt-1 text-xs sm:text-sm font-semibold text-[#666666]">
                            Sell, Shop, and Swap on Campus
                        </div>
                    </motion.div>

                    {/* Subtle Progress Bar */}
                    <div className="mt-7 h-1 w-36 rounded-full bg-slate-100 overflow-hidden">
                        <motion.div
                            initial={{ x: '-100%' }}
                            animate={{ x: '0%' }}
                            transition={{ duration: 1.15, ease: 'easeInOut' }}
                            className="h-full w-full rounded-full bg-gradient-unx-coral"
                        />
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
