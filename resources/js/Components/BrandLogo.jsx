import { motion } from 'framer-motion';

/**
 * Custom animated BAUETExchange ("B" Campus Mark) inspired by minimal organic vector logo motion:
 * - Self-drawing circular halo ring
 * - Sculpted chunky "B" with right-side exchange notch cutout
 * - Spring-popping twin campus sprout/wings on top
 * - Playful floating coral-orange accent dot (#FA5A39)
 */
export default function BrandLogo({
    variant = 'full', // 'icon' | 'full' | 'stacked'
    size = 'md', // 'xs' | 'sm' | 'md' | 'lg' | 'xl'
    darkSurface = false,
    showSubtitle = false,
    subtitle = 'Campus App',
    animateLoop = true,
    className = '',
}) {
    const iconSizes = {
        xs: 28,
        sm: 34,
        md: 40,
        lg: 56,
        xl: 112,
    };

    const textSizes = {
        xs: 'text-sm',
        sm: 'text-base',
        md: 'text-[17px] sm:text-xl',
        lg: 'text-2xl',
        xl: 'text-3xl sm:text-4xl',
    };

    const px = iconSizes[size] || 40;
    const isLarge = size === 'lg' || size === 'xl';

    const mark = (
        <motion.div
            whileHover={{ scale: 1.07 }}
            transition={{ type: 'spring', stiffness: 360, damping: 18 }}
            className="relative inline-flex items-center justify-center shrink-0 select-none"
            style={{ width: px, height: px }}
        >
            <svg
                viewBox="0 0 120 120"
                width={px}
                height={px}
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="overflow-visible"
            >
                <defs>
                    <linearGradient id="bxBodyGrad" x1="18" y1="22" x2="92" y2="104" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor={darkSurface ? '#FFFFFF' : '#5B2CE0'} />
                        <stop offset="100%" stopColor={darkSurface ? '#E9D5FF' : '#8B2CE0'} />
                    </linearGradient>
                    <linearGradient id="bxLeafGrad" x1="50" y1="8" x2="88" y2="38" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#34D399" />
                        <stop offset="100%" stopColor="#10B981" />
                    </linearGradient>
                    <linearGradient id="bxRingGrad" x1="8" y1="8" x2="112" y2="112" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor={darkSurface ? '#A78BFA' : '#6537EB'} stopOpacity="0.45" />
                        <stop offset="50%" stopColor="#FA5A39" stopOpacity="0.45" />
                        <stop offset="100%" stopColor={darkSurface ? '#34D399' : '#B033DB'} stopOpacity="0.45" />
                    </linearGradient>
                </defs>

                {/* Thin self-drawing circular ring */}
                <motion.circle
                    cx="60"
                    cy="60"
                    r="55"
                    stroke="url(#bxRingGrad)"
                    strokeWidth={isLarge ? '2' : '3'}
                    strokeLinecap="round"
                    initial={{ pathLength: 0, rotate: -90 }}
                    animate={{ pathLength: 1, rotate: 0 }}
                    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                    style={{ originX: '60px', originY: '60px' }}
                />

                {/* Soft circular backdrop */}
                <circle
                    cx="60"
                    cy="60"
                    r="50"
                    fill={darkSurface ? 'rgba(255,255,255,0.06)' : 'rgba(101,55,235,0.06)'}
                />

                {/* Sculpted chunky "B" with right-side bite/exchange notch */}
                <motion.g
                    initial={{ scale: 0.45, opacity: 0, y: 6 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 18, delay: 0.08 }}
                    style={{ originX: '56px', originY: '68px' }}
                >
                    <path
                        d="M34 40 C34 35.5 37.5 32 42 32 L63 32 C74 32 82 38.5 82 47.5 C82 51.5 80.2 54.8 77.2 57.2 C72.5 58.2 69 62.2 69 67.2 C69 72.5 72.8 76.7 77.8 77.5 C81.8 80.3 84 84.4 84 89.2 C84 98.5 75.5 104 63.5 104 L42 104 C37.5 104 34 100.5 34 96 Z"
                        fill="url(#bxBodyGrad)"
                    />
                    {/* Inner B counters (clean geometric openings) */}
                    <rect
                        x="47"
                        y="44"
                        width="16"
                        height="13"
                        rx="6.5"
                        fill={darkSurface ? '#151226' : '#FFFFFF'}
                    />
                    <rect
                        x="47"
                        y="70"
                        width="19"
                        height="19"
                        rx="7.5"
                        fill={darkSurface ? '#151226' : '#FFFFFF'}
                    />
                </motion.g>

                {/* Sprouting twin campus leaf / wings on top of the B */}
                <motion.g
                    initial={{ scale: 0, rotate: -22, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.28 }}
                    style={{ originX: '58px', originY: '34px' }}
                >
                    {/* Small left leaf */}
                    <path
                        d="M57 32 C50 28 45 21 47 14 C54 15 59 22 59 31 Z"
                        fill="#34D399"
                    />
                    {/* Larger right leaf */}
                    <path
                        d="M59 32 C61 20 71 12 85 13 C82 26 72 34 59 34 Z"
                        fill="url(#bxLeafGrad)"
                    />
                </motion.g>

                {/* Playful bouncing coral-orange orb dot beside the notch */}
                <motion.circle
                    cx="88"
                    cy="58"
                    r="8.5"
                    fill="#FA5A39"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={
                        animateLoop
                            ? { scale: 1, opacity: 1, y: [0, -3, 0] }
                            : { scale: 1, opacity: 1 }
                    }
                    transition={
                        animateLoop
                            ? {
                                  scale: { type: 'spring', stiffness: 340, damping: 14, delay: 0.42 },
                                  opacity: { duration: 0.25, delay: 0.42 },
                                  y: { duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: 0.9 },
                              }
                            : { type: 'spring', stiffness: 340, damping: 14, delay: 0.42 }
                    }
                />
            </svg>
        </motion.div>
    );

    if (variant === 'icon') {
        return <span className={className}>{mark}</span>;
    }

    if (variant === 'stacked') {
        return (
            <div className={`inline-flex flex-col items-center text-center ${className}`}>
                {mark}
                <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25, duration: 0.4 }}
                    className={`mt-2 font-display font-extrabold tracking-tight ${textSizes[size] || textSizes.lg}`}
                >
                    <span className={darkSurface ? 'text-white' : 'text-[#2B1B5A]'}>BAUET</span>
                    <span className="text-gradient-unx">Exchange</span>
                </motion.div>
                {showSubtitle && (
                    <span className={`text-xs font-semibold mt-0.5 ${darkSurface ? 'text-white/75' : 'text-[#FA5A39]'}`}>
                        {subtitle}
                    </span>
                )}
            </div>
        );
    }

    return (
        <div className={`inline-flex items-center gap-2 shrink-0 ${className}`}>
            {mark}
            <div className="leading-tight">
                <span className={`font-display font-extrabold tracking-tight block ${textSizes[size] || textSizes.md}`}>
                    <span className={darkSurface ? 'text-white' : 'text-gradient-unx'}>BAUETExchange</span>
                </span>
                {showSubtitle && (
                    <span className={`md:hidden text-[10px] font-bold block -mt-0.5 ${darkSurface ? 'text-white/65' : 'text-[#888888]'}`}>
                        {subtitle}
                    </span>
                )}
            </div>
        </div>
    );
}
