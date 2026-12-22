import { Head, useForm } from '@inertiajs/react';
import { Save, Loader2, Upload } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';

export default function Edit({ profile, departments = [] }) {
    const { data, setData, post, processing, errors } = useForm({
        full_name: profile.full_name || '',
        department: profile.department || 'CSE',
        batch: profile.batch || '',
        phone: profile.phone || '',
        hall_or_address: profile.hall_or_address || '',
        bio: profile.bio || '',
        avatar: null,
    });

    const submit = (e) => {
        e.preventDefault();
        post('/profile/edit', { forceFormData: true });
    };

    return (
        <AppLayout>
            <Head title="Edit Profile" />
            <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
                <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8">
                    <h1 className="text-2xl font-extrabold text-slate-900">Student Profile</h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Verified BAUET ID: <span className="font-bold text-slate-800">{profile.student_id}</span> • {profile.email}
                    </p>

                    <form onSubmit={submit} className="mt-6 space-y-4">
                        <div className="flex items-center gap-4">
                            <div className="h-16 w-16 rounded-2xl bg-emerald-100 text-emerald-800 font-extrabold text-xl flex items-center justify-center overflow-hidden">
                                {profile.avatar_path ? (
                                    <img src={profile.avatar_path} alt={profile.full_name} className="h-full w-full object-cover" />
                                ) : (
                                    profile.full_name?.charAt(0)?.toUpperCase()
                                )}
                            </div>
                            <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer">
                                <Upload className="w-4 h-4" />
                                {data.avatar ? data.avatar.name : 'Upload New Avatar (Max 2MB)'}
                                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => setData('avatar', e.target.files[0])} />
                            </label>
                        </div>
                        {errors.avatar && <p className="text-xs text-rose-600">{errors.avatar}</p>}

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Full Name</label>
                            <input
                                type="text"
                                value={data.full_name}
                                onChange={(e) => setData('full_name', e.target.value)}
                                required
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:bg-white focus:border-emerald-500 focus:outline-none"
                            />
                            {errors.full_name && <p className="mt-1 text-xs text-rose-600">{errors.full_name}</p>}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Department</label>
                                <select
                                    value={data.department}
                                    onChange={(e) => setData('department', e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-emerald-500 focus:outline-none"
                                >
                                    {departments.map((d) => <option key={d} value={d}>{d}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Batch</label>
                                <input
                                    type="text"
                                    value={data.batch}
                                    onChange={(e) => setData('batch', e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:bg-white focus:border-emerald-500 focus:outline-none"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Phone</label>
                                <input
                                    type="text"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:bg-white focus:border-emerald-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Hall / Campus Area</label>
                                <input
                                    type="text"
                                    value={data.hall_or_address}
                                    onChange={(e) => setData('hall_or_address', e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:bg-white focus:border-emerald-500 focus:outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Short Bio</label>
                            <textarea
                                rows={3}
                                value={data.bio}
                                onChange={(e) => setData('bio', e.target.value)}
                                placeholder="Tell fellow BAUET students your preferred campus meetup times or spots..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:bg-white focus:border-emerald-500 focus:outline-none"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 transition"
                        >
                            {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            Save Changes
                        </button>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
