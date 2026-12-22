import { useEffect, useState } from 'react';
import { usePage, Link } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, XCircle, Info, X, ExternalLink } from 'lucide-react';

export default function FlashToast() {
    const { flash } = usePage().props;
    const [visible, setVisible] = useState(false);

    const active = flash?.error
        ? { type: 'error', text: flash.error, Icon: XCircle, cls: 'bg-rose-50 border-rose-200 text-rose-900', iconCls: 'text-rose-600' }
        : flash?.warning
        ? { type: 'warning', text: flash.warning, Icon: AlertTriangle, cls: 'bg-amber-50 border-amber-200 text-amber-900', iconCls: 'text-amber-600' }
        : flash?.success
        ? { type: 'success', text: flash.success, Icon: CheckCircle2, cls: 'bg-emerald-50 border-emerald-200 text-emerald-900', iconCls: 'text-emerald-600' }
        : flash?.info
        ? { type: 'info', text: flash.info, Icon: Info, cls: 'bg-sky-50 border-sky-200 text-sky-900', iconCls: 'text-sky-600' }
        : null;

    useEffect(() => {
        if (active) {
            setVisible(true);
            const timer = setTimeout(() => setVisible(false), 6000);
            return () => clearTimeout(timer);
        }
        setVisible(false);
    }, [flash?.error, flash?.warning, flash?.success, flash?.info]);

    return (
        <div className="fixed top-20 right-4 z-50 flex flex-col gap-2 max-w-md w-[calc(100vw-2rem)] pointer-events-none">
            <AnimatePresence>
                {visible && active && (
                    <motion.div
                        initial={{ opacity: 0, y: -12, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.96 }}
                        transition={{ duration: 0.2 }}
                        className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-4 shadow-lg ${active.cls}`}
                        role="alert"
                    >
                        <active.Icon className={`w-5 h-5 shrink-0 mt-0.5 ${active.iconCls}`} />
                        <div className="flex-1 text-sm font-medium leading-snug">
                            <p>{active.text}</p>
                            {flash?.dev_verify_url && (
                                <Link
                                    href={flash.dev_verify_url}
                                    className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 transition"
                                >
                                    Verify BAUET Email Now
                                    <ExternalLink className="w-3.5 h-3.5" />
                                </Link>
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={() => setVisible(false)}
                            className="p-1 rounded-lg hover:bg-black/5 transition"
                            aria-label="Dismiss notification"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
