import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const SPLASH_KEY = 'bauet_splash_shown_v2';

export default function SplashIntro() {
    const [show, setShow] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const alreadyShown = sessionStorage.getItem(SPLASH_KEY);
        if (alreadyShown) return;

        setShow(true);
        sessionStorage.setItem(SPLASH_KEY, '1');

        const timer = setTimeout(() => setShow(false), 1650);
        return () => clearTimeout(timer);
    }, []);

    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 1.06 }}
                    transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                    className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0F0B1E] px-6 overflow-hidden select-none"
                >
                    {/* Animated Aurora Glows */}
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1.15, opacity: 0.45 }}
                        transition={{ duration: 1.2, ease: 'easeOut' }}
                        className="pointer-events-none absolute -top-20 -left-20 h-96 w-96 rounded-full bg-[#6537EB] blur-[100px]"
                    />
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1.15, opacity: 0.4 }}
                        transition={{ duration: 1.2, delay: 0.15, ease: 'easeOut' }}
                        className="pointer-events-none absolute -bottom-24 -right-20 h-96 w-96 rounded-full bg-[#FA5A39] blur-[100px]"
                    />

                    {/* Multi-layered Animated BX App Emblem */}
                    <div className="relative flex items-center justify-center">
                        {/* Outer expanding ripple 1 */}
                        <motion.div
                            initial={{ scale: 0.75, opacity: 0.65 }}
                            animate={{ scale: 1.9, opacity: 0 }}
                            transition={{ duration: 1.35, repeat: Infinity, ease: 'easeOut' }}
                            className="absolute h-28 w-28 rounded-[32px] border-2 border-[#B033DB]/60"
                        />
                        {/* Outer expanding ripple 2 */}
                        <motion.div
                            initial={{ scale: 0.75, opacity: 0.55 }}
                            animate={{ scale: 1.65, opacity: 0 }}
                            transition={{ duration: 1.35, delay: 0.35, repeat: Infinity, ease: 'easeOut' }}
                            className="absolute h-28 w-28 rounded-[32px] border-2 border-[#FA5A39]/60"
                        />

                        {/* Rotating luminous halo ring */}
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 3.5, repeat: Infinity, ease: 'linear' }}
                            className="absolute h-[118px] w-[118px] rounded-[34px] p-[2.5px] opacity-90"
                            style={{
                                background:
                                    'conic-gradient(from 0deg, #6537EB, #B033DB, #D34478, #FC7152, #FA5A39, #6537EB)',
                            }}
                        >
                            <div className="h-full w-full rounded-[31px] bg-[#0F0B1E]" />
                        </motion.div>

                        {/* Main Spring-Popped Glossy BX Icon */}
                        <motion.div
                            initial={{ scale: 0.35, rotate: -18, opacity: 0 }}
                            animate={{ scale: 1, rotate: 0, opacity: 1 }}
                            transition={{ type: 'spring', stiffness: 240, damping: 16 }}
                            className="relative flex h-24 w-24 items-center justify-center rounded-[26px] bg-gradient-to-br from-[#6537EB] via-[#B033DB] to-[#FA5A39] text-white shadow-[0_20px_60px_rgba(101,55,235,0.55)] overflow-hidden"
                        >
                            {/* Glossy diagonal shimmer sweep */}
                            <motion.div
                                initial={{ x: '-140%' }}
                                animate={{ x: '220%' }}
                                transition={{ delay: 0.35, duration: 0.85, ease: 'easeInOut' }}
                                className="pointer-events-none absolute inset-y-0 w-12 -skew-x-25 bg-white/35 blur-[2px]"
                            />
                            <motion.span
                                initial={{ scale: 0.7, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ delay: 0.15, duration: 0.35 }}
                                className="relative font-display text-4xl font-black tracking-tighter drop-shadow-sm"
                            >
                                BX
                            </motion.span>
                        </motion.div>
                    </div>

                    {/* Kinetic Brand Wordmark */}
                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.28, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                        className="mt-8 text-center"
                    >
                        <div className="font-display text-3xl sm:text-4xl font-black tracking-tight">
                            <span className="text-white">BAUET</span>
                            <span className="text-gradient-unx">Exchange</span>
                        </div>

                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.45, duration: 0.35 }}
                            className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3.5 py-1 text-[11px] font-bold tracking-wider uppercase text-white/85"
                        >
                            <span className="h-1.5 w-1.5 rounded-full bg-[#FA5A39] animate-pulse" />
                            Campus Buy • Sell • Swap
                        </motion.div>
                    </motion.div>

                    {/* Native App Loading Dots */}
                    <div className="mt-8 flex items-center gap-2">
                        {[0, 1, 2].map((i) => (
                            <motion.span
                                key={i}
                                initial={{ opacity: 0.3, scale: 0.8 }}
                                animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
                                transition={{ duration: 0.9, delay: i * 0.16, repeat: Infinity }}
                                className="h-2 w-2 rounded-full bg-gradient-to-r from-[#6537EB] to-[#FA5A39]"
                            />
                        ))}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
