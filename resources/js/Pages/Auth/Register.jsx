import { Head, Link, useForm } from '@inertiajs/react';
import { UserPlus, Loader2 } from 'lucide-react';
import GuestLayout from '@/Layouts/GuestLayout';

export default function Register({ departments = [] }) {
    const { data, setData, post, processing, errors } = useForm({
        full_name: '',
        email: '',
        student_id: '',
        department: departments[0] || 'CSE',
        batch: '',
        phone: '',
        hall_or_address: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/register');
    };

    return (
        <GuestLayout>
            <Head title="Register BAUET Account" />
            <div className="card-unx feature-bar-top p-7 sm:p-8">
                <div className="mb-5">
                    <h2 className="font-display text-2xl font-extrabold text-[#333333]">Create BAUET Account</h2>
                    <p className="mt-1 text-sm text-[#666666]">
                        Use your official <span className="font-bold text-[#6537EB]">@bauet.ac.bd</span> email for instant campus verification.
                    </p>
                </div>

                <form onSubmit={submit} className="space-y-3.5">
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#666666] mb-1">Full Name</label>
                        <input
                            type="text"
                            value={data.full_name}
                            onChange={(e) => setData('full_name', e.target.value)}
                            placeholder="e.g., Tanvir Ahmed"
                            required
                            className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#6537EB] focus:outline-none"
                        />
                        {errors.full_name && <p className="mt-1 text-xs text-[#E84852]">{errors.full_name}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-[#666666] mb-1">BAUET Email</label>
                            <input
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="name@bauet.ac.bd"
                                required
                                className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#6537EB] focus:outline-none"
                            />
                            {errors.email && <p className="mt-1 text-xs text-[#E84852]">{errors.email}</p>}
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-[#666666] mb-1">Student ID</label>
                            <input
                                type="text"
                                value={data.student_id}
                                onChange={(e) => setData('student_id', e.target.value)}
                                placeholder="e.g., 21104015"
                                required
                                className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#6537EB] focus:outline-none"
                            />
                            {errors.student_id && <p className="mt-1 text-xs text-[#E84852]">{errors.student_id}</p>}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-[#666666] mb-1">Department</label>
                            <select
                                value={data.department}
                                onChange={(e) => setData('department', e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3 py-2.5 text-sm focus:bg-white focus:border-[#6537EB] focus:outline-none"
                            >
                                {departments.map((d) => <option key={d} value={d}>{d}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-[#666666] mb-1">Batch</label>
                            <input
                                type="text"
                                value={data.batch}
                                onChange={(e) => setData('batch', e.target.value)}
                                placeholder="e.g., 14th"
                                className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#6537EB] focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-[#666666] mb-1">Phone (Optional)</label>
                            <input
                                type="text"
                                value={data.phone}
                                onChange={(e) => setData('phone', e.target.value)}
                                placeholder="017XXXXXXXX"
                                className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#6537EB] focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-[#666666] mb-1">Hall / Campus Area</label>
                            <input
                                type="text"
                                value={data.hall_or_address}
                                onChange={(e) => setData('hall_or_address', e.target.value)}
                                placeholder="Boral Hall / Day Scholar"
                                className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#6537EB] focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-[#666666] mb-1">Password</label>
                            <input
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder="Min. 8 chars"
                                required
                                className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#6537EB] focus:outline-none"
                            />
                            {errors.password && <p className="mt-1 text-xs text-[#E84852]">{errors.password}</p>}
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-[#666666] mb-1">Confirm Password</label>
                            <input
                                type="password"
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                placeholder="Repeat password"
                                required
                                className="w-full rounded-xl border border-slate-200 bg-[#F8F9FA] px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#6537EB] focus:outline-none"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="btn-unx-primary w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold disabled:opacity-60 mt-2"
                    >
                        {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                        Register &amp; Verify BAUET Email
                    </button>
                </form>

                <p className="mt-5 text-center text-sm text-[#666666]">
                    Already verified?{' '}
                    <Link href="/login" className="font-bold text-[#6537EB] hover:underline">
                        Sign In
                    </Link>
                </p>
            </div>
        </GuestLayout>
    );
}
