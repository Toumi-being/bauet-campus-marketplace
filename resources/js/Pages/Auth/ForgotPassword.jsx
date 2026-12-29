import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Mail, ArrowRight, Loader2, KeyRound, CheckCircle2 } from 'lucide-react';
import GuestLayout from '@/Layouts/GuestLayout';

export default function ForgotPassword() {
    const { flash } = usePage().props;
    const { data, setData, post, processing, errors } = useForm({
        identifier: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/forgot-password');
    };

    return (
        <GuestLayout>
            <Head title="Forgot Password" />
            <div className="card-unx feature-bar-top p-7 sm:p-9">
                <div className="mb-6">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#6537EB]/10 text-[#6537EB] mb-3">
                        <KeyRound className="w-5 h-5" />
                    </div>
                    <h2 className="font-display text-2xl font-extrabold text-[#333333]">Reset your password</h2>
                    <p className="mt-1 text-sm text-[#666666]">
                        Enter your <span className="font-bold text-[#6537EB]">@bauet.ac.bd</span> email or Student ID to receive a secure reset link.
                    </p>
                </div>

                {flash?.dev_verify_url && (
                    <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900 space-y-2">
                        <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            Reset Link Ready (Instant Campus Recovery)
                        </div>
                        <p>Click below to set your new password immediately:</p>
                        <Link
                            href={flash.dev_verify_url}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                            Open Password Reset Page <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>
                )}

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#666666] mb-1.5">
                            BAUET Email or Student ID
                        </label>
                        <div className="relative">
                            <Mail className="w-4 h-4 text-[#6537EB] absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                value={data.identifier}
                                onChange={(e) => setData('identifier', e.target.value)}
                                placeholder="rafi.cse@bauet.ac.bd or 21104012"
                                required
                                className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] pl-10 pr-4 py-2.5 text-sm focus:bg-white focus:border-[#6537EB] focus:outline-none focus:ring-2 focus:ring-[#6537EB]/15"
                            />
                        </div>
                        {errors.identifier && <p className="mt-1.5 text-xs font-medium text-[#E84852]">{errors.identifier}</p>}
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="btn-unx-primary w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold disabled:opacity-60"
                    >
                        {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                        Send Reset Link
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-[#666666]">
                    Remembered your password?{' '}
                    <Link href="/login" className="font-bold text-[#6537EB] hover:underline">
                        Back to Sign In
                    </Link>
                </p>
            </div>
        </GuestLayout>
    );
}
