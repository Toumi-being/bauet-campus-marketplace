import { Head, Link, useForm } from '@inertiajs/react';
import { Lock, ArrowRight, Loader2, ShieldCheck } from 'lucide-react';
import GuestLayout from '@/Layouts/GuestLayout';

export default function ResetPassword({ token, email }) {
    const { data, setData, post, processing, errors } = useForm({
        token,
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/reset-password');
    };

    return (
        <GuestLayout>
            <Head title="Set New Password" />
            <div className="card-unx feature-bar-top p-7 sm:p-9">
                <div className="mb-6">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 mb-3">
                        <ShieldCheck className="w-5 h-5" />
                    </div>
                    <h2 className="font-display text-2xl font-extrabold text-[#333333]">Set New Password</h2>
                    <p className="mt-1 text-sm text-[#666666]">
                        Choose a strong password for <span className="font-bold text-[#6537EB]">{email}</span>.
                    </p>
                </div>

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#666666] mb-1.5">
                            New Password (min 8 chars)
                        </label>
                        <div className="relative">
                            <Lock className="w-4 h-4 text-[#6537EB] absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder="Enter new password"
                                required
                                minLength={8}
                                className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] pl-10 pr-4 py-2.5 text-sm focus:bg-white focus:border-[#6537EB] focus:outline-none focus:ring-2 focus:ring-[#6537EB]/15"
                            />
                        </div>
                        {errors.password && <p className="mt-1.5 text-xs font-medium text-[#E84852]">{errors.password}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#666666] mb-1.5">
                            Confirm New Password
                        </label>
                        <div className="relative">
                            <Lock className="w-4 h-4 text-[#6537EB] absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="password"
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                placeholder="Re-enter new password"
                                required
                                minLength={8}
                                className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] pl-10 pr-4 py-2.5 text-sm focus:bg-white focus:border-[#6537EB] focus:outline-none focus:ring-2 focus:ring-[#6537EB]/15"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="btn-unx-primary w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold disabled:opacity-60"
                    >
                        {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                        Update Password
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-[#666666]">
                    <Link href="/login" className="font-bold text-[#6537EB] hover:underline">
                        Back to Sign In
                    </Link>
                </p>
            </div>
        </GuestLayout>
    );
}
