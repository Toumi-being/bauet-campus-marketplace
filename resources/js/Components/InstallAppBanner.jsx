import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Smartphone, Share, X } from 'lucide-react';

const DISMISS_KEY = 'bauet_pwa_dismissed_until';

export default function InstallAppBanner() {
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [showIosGuide, setShowIosGuide] = useState(false);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        // Already running as installed standalone app -> do not show banner
        const isStandalone =
            window.matchMedia('(display-mode: standalone)').matches ||
            window.navigator.standalone === true;
        if (isStandalone) return;

        // Respect recent dismissal (7 days)
        const dismissedUntil = Number(localStorage.getItem(DISMISS_KEY) || 0);
        if (dismissedUntil > Date.now()) return;

        const handleBeforeInstall = (e) => {
            e.preventDefault();
            setDeferredPrompt(e);
            setVisible(true);
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstall);

        // Detect iPhone / iPad Safari (no beforeinstallprompt on iOS)
        const ua = window.navigator.userAgent.toLowerCase();
        const isIos = /iphone|ipad|ipod/.test(ua);
        const isSafari = /safari/.test(ua) && !/crios|fxios|edgios/.test(ua);
        if (isIos && isSafari) {
            setShowIosGuide(true);
            setVisible(true);
        }

        const handleInstalled = () => {
            setVisible(false);
            setDeferredPrompt(null);
        };
        window.addEventListener('appinstalled', handleInstalled);

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
            window.removeEventListener('appinstalled', handleInstalled);
        };
    }, []);

    const dismiss = () => {
        setVisible(false);
        localStorage.setItem(DISMISS_KEY, String(Date.now() + 7 * 24 * 60 * 60 * 1000));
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
            {visible && (
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 24 }}
                    transition={{ duration: 0.25 }}
                    className="fixed bottom-20 md:bottom-5 left-4 right-4 md:left-auto md:right-5 z-50 md:max-w-sm"
                >
                    <div className="rounded-2xl bg-white border border-slate-200/90 shadow-[0_15px_45px_rgba(101,55,235,0.2)] p-4 flex items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-unx-purple text-white font-display font-extrabold text-sm shadow-md">
                            BX
                        </div>

                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#333333]">
                                <Smartphone className="w-4 h-4 text-[#6537EB] shrink-0" />
                                <span>Install BAUETExchange App</span>
                            </div>

                            {showIosGuide ? (
                                <p className="mt-1 text-xs text-[#666666] leading-snug">
                                    Tap <Share className="inline w-3.5 h-3.5 text-[#6537EB] mx-0.5" /> <strong>Share</strong> in Safari, then choose <strong>Add to Home Screen</strong> for the full-screen app experience.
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
