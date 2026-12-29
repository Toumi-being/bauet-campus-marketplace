import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Smartphone, Share, X, MoreVertical } from 'lucide-react';
import BrandLogo from '@/Components/BrandLogo';

const LEGACY_DISMISS_KEY = 'bauet_pwa_dismissed_until';

export default function InstallAppBanner() {
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [platformMode, setPlatformMode] = useState('native'); // 'native' | 'ios' | 'browser'
    const [visible, setVisible] = useState(false);
    const [dismissedThisVisit, setDismissedThisVisit] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        // Clear any legacy 7-day dismissal lock so the banner shows again on every fresh visit
        try {
            localStorage.removeItem(LEGACY_DISMISS_KEY);
        } catch {
            // ignore storage errors
        }

        // Already running as installed standalone app -> do not show banner
        const isStandalone =
            window.matchMedia('(display-mode: standalone)').matches ||
            window.navigator.standalone === true;
        if (isStandalone) return;

        const ua = window.navigator.userAgent.toLowerCase();
        const isIos = /iphone|ipad|ipod/.test(ua);
        const isSafari = /safari/.test(ua) && !/crios|fxios|edgios/.test(ua);

        let promptReceived = false;

        const handleBeforeInstall = (e) => {
            e.preventDefault();
            promptReceived = true;
            setDeferredPrompt(e);
            setPlatformMode('native');
            setVisible(true);
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstall);

        // If native beforeinstallprompt hasn't fired (e.g. iOS Safari or browser cooldown), still show the install banner on fresh visits
        const fallbackTimer = setTimeout(() => {
            if (!promptReceived) {
                setPlatformMode(isIos && isSafari ? 'ios' : 'browser');
                setVisible(true);
            }
        }, 1400);

        const handleInstalled = () => {
            setVisible(false);
            setDeferredPrompt(null);
        };
        window.addEventListener('appinstalled', handleInstalled);

        return () => {
            clearTimeout(fallbackTimer);
            window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
            window.removeEventListener('appinstalled', handleInstalled);
        };
    }, []);

    const dismiss = () => {
        // Dismiss only for the current page session — next time the user enters the site, it will show again
        setDismissedThisVisit(true);
        setVisible(false);
    };

    const installNow = async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
            setVisible(false);
        }
        setDeferredPrompt(null);
    };

    return (
        <AnimatePresence>
            {visible && !dismissedThisVisit && (
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 24 }}
                    transition={{ duration: 0.25 }}
                    className="fixed bottom-20 md:bottom-5 left-4 right-4 md:left-auto md:right-5 z-50 md:max-w-sm"
                >
                    <div className="rounded-2xl bg-white border border-slate-200/90 shadow-[0_15px_45px_rgba(101,55,235,0.2)] p-4 flex items-start gap-3">
                        <BrandLogo variant="icon" size="md" className="shrink-0" />

                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#333333]">
                                <Smartphone className="w-4 h-4 text-[#6537EB] shrink-0" />
                                <span>Install BAUETExchange App</span>
                            </div>

                            {platformMode === 'native' && deferredPrompt ? (
                                <>
                                    <p className="mt-0.5 text-xs text-[#666666] leading-snug">
                                        Add to your Home Screen for 1-tap full-screen campus trading!
                                    </p>
                                    <button
                                        type="button"
                                        onClick={installNow}
                                        className="btn-unx-primary mt-2.5 inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold"
                                    >
                                        <Download className="w-3.5 h-3.5" /> Install Web App
                                    </button>
                                </>
                            ) : platformMode === 'ios' ? (
                                <p className="mt-1 text-xs text-[#666666] leading-snug">
                                    Tap <Share className="inline w-3.5 h-3.5 text-[#6537EB] mx-0.5" /> <strong>Share</strong> in Safari, then choose <strong>Add to Home Screen</strong> for the full-screen app experience.
                                </p>
                            ) : (
                                <p className="mt-1 text-xs text-[#666666] leading-snug">
                                    Open browser menu <MoreVertical className="inline w-3.5 h-3.5 text-[#6537EB]" /> or address bar install icon and tap <strong>Install App / Add to Home Screen</strong>.
                                </p>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={dismiss}
                            aria-label="Dismiss install prompt"
                            className="p-1 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
