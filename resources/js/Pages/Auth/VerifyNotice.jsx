import { Head, Link, router } from '@inertiajs/react';
import { MailCheck, RefreshCw, ExternalLink, LogOut } from 'lucide-react';
import GuestLayout from '@/Layouts/GuestLayout';

export default function VerifyNotice({ email, devVerifyUrl }) {
    return (
        <GuestLayout>
            <Head title="Verify BAUET Email" />
            <div className="rounded-3xl bg-white border border-slate-200 shadow-xl p-8 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 mb-5">
                    <MailCheck className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-extrabold text-slate-900">Verify Your BAUET Email</h2>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                    We sent a verification link to <span className="font-bold text-slate-900">{email}</span>. Only verified BAUET students can browse, post, buy, or exchange items.
                </p>

                {devVerifyUrl && (
                    <div className="mt-5 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-left">
                        <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1">
                            Local Dev Verification Shortcut
                        </div>
                        <p className="text-xs text-emerald-700 mb-3">
                            Click below to complete email verification immediately in local development mode:
                        </p>
                        <Link
                            href={devVerifyUrl}
                            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition"
                        >
                            Verify My BAUET Account Now
                            <ExternalLink className="w-4 h-4" />
                        </Link>
                    </div>
                )}

                <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
                    <button
                        type="button"
                        onClick={() => router.post('/verify-email/resend')}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                    >
                        <RefreshCw className="w-4 h-4" /> Resend Link
                    </button>
                    <button
                        type="button"
                        onClick={() => router.post('/logout')}
                        className="inline-flex items-center justify-center gap-2 rounded-xl text-sm font-semibold text-rose-600 px-4 py-2.5 hover:bg-rose-50 transition"
                    >
                        <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                </div>
            </div>
        </GuestLayout>
    );
}
