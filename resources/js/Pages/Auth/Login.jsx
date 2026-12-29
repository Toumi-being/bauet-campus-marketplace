import { Head, Link, useForm } from '@inertiajs/react';
import { Mail, Lock, ArrowRight, Loader2 } from 'lucide-react';
import GuestLayout from '@/Layouts/GuestLayout';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        identifier: '',
        password: '',
        remember: true,
    });

    const submit = (e) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <GuestLayout>
            <Head title="Sign In" />
            <div className="card-unx feature-bar-top p-7 sm:p-9">
                <div className="mb-6">
                    <h2 className="font-display text-2xl font-extrabold text-[#333333]">Welcome back</h2>
                    <p className="mt-1 text-sm text-[#666666]">
                        Sign in with your <span className="font-bold text-[#6537EB]">@bauet.ac.bd</span> email or Student ID.
                    </p>
                </div>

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
                                placeholder="student@bauet.ac.bd or 21104015"
                                required
                                className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] pl-10 pr-4 py-2.5 text-sm focus:bg-white focus:border-[#6537EB] focus:outline-none focus:ring-2 focus:ring-[#6537EB]/15"
                            />
                        </div>
                        {errors.identifier && <p className="mt-1.5 text-xs font-medium text-[#E84852]">{errors.identifier}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#666666] mb-1.5">
                            Password
                        </label>
                        <div className="relative">
                            <Lock className="w-4 h-4 text-[#6537EB] absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder="Enter your password"
                                required
                                className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] pl-10 pr-4 py-2.5 text-sm focus:bg-white focus:border-[#6537EB] focus:outline-none focus:ring-2 focus:ring-[#6537EB]/15"
                            />
                        </div>
                        {errors.password && <p className="mt-1.5 text-xs font-medium text-[#E84852]">{errors.password}</p>}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                        <label className="flex items-center gap-2 text-sm text-[#666666]">
                            <input
                                type="checkbox"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="rounded border-slate-300 text-[#6537EB] focus:ring-[#6537EB]"
                            />
                            Keep me signed in
                        </label>
                        <Link href="/forgot-password" className="text-xs font-bold text-[#6537EB] hover:underline">
                            Forgot password?
                        </Link>
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="btn-unx-primary w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold disabled:opacity-60"
                    >
                        {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                        Sign In to BAUETExchange
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-[#666666]">
                    New to BAUETExchange?{' '}
                    <Link href="/register" className="font-bold text-[#6537EB] hover:underline">
                        Create Student Account
                    </Link>
                </p>
            </div>
        </GuestLayout>
    );
}
