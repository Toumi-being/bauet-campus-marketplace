import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Smartphone, Share, X, MoreVertical } from 'lucide-react';
import BrandLogo from '@/Components/BrandLogo';

const LEGACY_DISMISS_KEY = 'bauet_pwa_dismissed_until';

export default function InstallAppBanner() {
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [isIosSafari, setIsIosSafari] = useState(false);
    const [showManualHint, setShowManualHint] = useState(false);
    const [visible, setVisible] = useState(false);
    const [dismissedThisVisit, setDismissedThisVisit] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        // Clear any legacy 7-day dismissal lock so banner returns on every new visit
        try {
            localStorage.removeItem(LEGACY_DISMISS_KEY);
        } catch {
            // ignore
        }

        // Already running as installed standalone app -> do not show banner
        const isStandalone =
            window.matchMedia('(display-mode: standalone)').matches ||
            window.navigator.standalone === true;
        if (isStandalone) return;

        const ua = window.navigator.userAgent.toLowerCase();
        const ios = /iphone|ipad|ipod/.test(ua);
        const safari = /safari/.test(ua) && !/crios|fxios|edgios/.test(ua);
        setIsIosSafari(ios && safari);

        // Pick up early beforeinstallprompt captured in <head> before React mounted!
        const syncGlobalPrompt = () => {
            if (window.__bxDeferredPrompt) {
                setDeferredPrompt(window.__bxDeferredPrompt);
                setShowManualHint(false);
                setVisible(true);
                return true;
            }
            return false;
        };

        const alreadyCaptured = syncGlobalPrompt();

        const handleBeforeInstall = (e) => {
            e.preventDefault();
            window.__bxDeferredPrompt = e;
            setDeferredPrompt(e);
            setShowManualHint(false);
            setVisible(true);
        };

        const handleReady = () => {
            syncGlobalPrompt();
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstall);
        window.addEventListener('bx:install-ready', handleReady);

        // On iOS Safari or if browser hasn't emitted beforeinstallprompt yet, show banner so user can still install
        const fallbackTimer = setTimeout(() => {
            if (!syncGlobalPrompt()) {
                setVisible(true);
            }
        }, alreadyCaptured ? 100 : 1200);

        const handleInstalled = () => {
            window.__bxDeferredPrompt = null;
            setVisible(false);
            setDeferredPrompt(null);
        };
        window.addEventListener('appinstalled', handleInstalled);

        return () => {
            clearTimeout(fallbackTimer);
            window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
            window.removeEventListener('bx:install-ready', handleReady);
            window.removeEventListener('appinstalled', handleInstalled);
        };
    }, []);

    const dismiss = () => {
        // Dismiss only for this visit — re-entering the site will show it again
        setDismissedThisVisit(true);
        setVisible(false);
    };

    const installNow = async () => {
        const promptEvent = deferredPrompt || window.__bxDeferredPrompt;
        if (promptEvent) {
            try {
                await promptEvent.prompt();
                const choice = await promptEvent.userChoice;
                if (choice?.outcome === 'accepted') {
                    setVisible(false);
                }
            } catch {
                setShowManualHint(true);
            }
            window.__bxDeferredPrompt = null;
            setDeferredPrompt(null);
            return;
        }
        // Fallback if browser didn't provide native prompt (e.g. iOS Safari or Chrome cooldown)
        setShowManualHint(true);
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

                            {isIosSafari ? (
                                <p className="mt-1 text-xs text-[#666666] leading-snug">
                                    Tap <Share className="inline w-3.5 h-3.5 text-[#6537EB] mx-0.5" /> <strong>Share</strong> in Safari, then choose <strong>Add to Home Screen</strong> to install on your iPhone.
                                </p>
                            ) : (
                                <>
                                    <p className="mt-0.5 text-xs text-[#666666] leading-snug">
                                        Add to your phone Home Screen for 1-tap full-screen campus trading!
                                    </p>
                                    <button
                                        type="button"
                                        onClick={installNow}
                                        className="btn-unx-primary mt-2.5 inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold"
                                    >
                                        <Download className="w-3.5 h-3.5" /> Install Web App
                                    </button>
                                    {showManualHint && (
                                        <p className="mt-2 rounded-xl bg-[#6537EB]/8 px-2.5 py-2 text-[11px] font-medium text-[#333333] leading-snug">
                                            Tap browser menu <MoreVertical className="inline w-3.5 h-3.5 text-[#6537EB]" /> → <strong>Install App</strong> / <strong>Add to Home Screen</strong>.
                                        </p>
                                    )}
                                </>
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
