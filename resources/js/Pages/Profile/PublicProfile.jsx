import { Head, Link } from '@inertiajs/react';
import { ShieldCheck, MapPin, Star, MessageSquare } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import ProductCard from '@/Components/ProductCard';

export default function PublicProfile({ student, listings = [], reviews = [] }) {
    return (
        <AppLayout>
            <Head title={`${student.full_name} — BAUET Student`} />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
                    <div className="flex items-center gap-5">
                        <div className="h-20 w-20 rounded-2xl bg-emerald-100 text-emerald-800 font-extrabold text-2xl flex items-center justify-center overflow-hidden shrink-0">
                            {student.avatar_path ? (
                                <img src={student.avatar_path} alt={student.full_name} className="h-full w-full object-cover" />
                            ) : (
                                student.full_name?.charAt(0)?.toUpperCase()
                            )}
                        </div>
                        <div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <h1 className="text-2xl font-extrabold text-slate-900">{student.full_name}</h1>
                                {student.is_verified && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                                        <ShieldCheck className="w-3.5 h-3.5" /> Verified BAUET
                                    </span>
                                )}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                                <span>{student.department}{student.batch ? ` • Batch ${student.batch}` : ''}</span>
                                {student.hall_or_address && (
                                    <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {student.hall_or_address}</span>
                                )}
                                <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                                    <Star className="w-4 h-4 fill-current" />
                                    {student.review_count ? `${student.avg_rating} (${student.review_count} reviews)` : 'No reviews yet'}
                                </span>
                            </div>
                            {student.bio && <p className="mt-2 text-sm text-slate-600 max-w-2xl">{student.bio}</p>}
                        </div>
                    </div>

                    <Link
                        href={`/messages?with=${student.id}`}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800 transition shrink-0"
                    >
                        <MessageSquare className="w-4 h-4" /> Message Student
                    </Link>
                </div>

                <h2 className="text-xl font-extrabold text-slate-900 mb-4">Active Listings ({listings.length})</h2>
                {listings.length === 0 ? (
                    <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500 mb-10">
                        No active listings from this student right now.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
                        {listings.map((p, idx) => <ProductCard key={p.id} product={p} index={idx} />)}
                    </div>
                )}

                <h2 className="text-xl font-extrabold text-slate-900 mb-4">Verified Campus Reviews ({reviews.length})</h2>
                {reviews.length === 0 ? (
                    <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
                        No transaction reviews yet.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {reviews.map((rev) => (
                            <div key={rev.id} className="rounded-2xl bg-white border border-slate-200 p-5">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="font-bold text-sm text-slate-900">
                                        {rev.reviewer?.full_name} <span className="text-xs font-medium text-slate-500">({rev.reviewer?.department})</span>
                                    </div>
                                    <div className="text-amber-500 font-bold text-sm">{'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}</div>
                                </div>
                                <p className="text-sm text-slate-600">{rev.comment || 'Smooth campus transaction!'}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
