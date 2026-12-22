import { Head, Link } from '@inertiajs/react';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';

const ERROR_COPY = {
    400: { title: 'Bad Request', desc: 'The request could not be processed. Please check your input and try again.' },
    403: { title: 'Access Denied', desc: 'You do not have permission to view this page or perform this action.' },
    404: { title: 'Page Not Found', desc: 'The listing or page you are looking for does not exist or has been removed.' },
    409: { title: 'Action Conflict', desc: 'This item or request has already been updated. Please refresh and try again.' },
    413: { title: 'File Too Large', desc: 'Your uploaded image exceeds the allowed campus upload size limit.' },
    429: { title: 'Too Many Requests', desc: 'You have made too many requests in a short time. Please wait a moment and retry.' },
    500: { title: 'Server Error', desc: 'Something went wrong on our end. The incident has been logged safely.' },
};

export default function ErrorPage({ status = 500, message = null }) {
    const meta = ERROR_COPY[status] || ERROR_COPY[500];

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
            <Head title={`${status} — ${meta.title}`} />
            <div className="max-w-md w-full rounded-3xl bg-white border border-slate-200 shadow-xl p-8 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 mb-5">
                    <ShieldAlert className="w-8 h-8" />
                </div>
                <div className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-extrabold tracking-widest text-slate-600 mb-3">
                    ERROR {status}
                </div>
                <h1 className="text-2xl font-extrabold text-slate-900">{meta.title}</h1>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{message || meta.desc}</p>

                <div className="mt-7 flex items-center justify-center gap-3">
                    <button
                        type="button"
                        onClick={() => window.history.back()}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                    >
                        <ArrowLeft className="w-4 h-4" /> Go Back
                    </button>
                    <Link
                        href="/marketplace"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 shadow-sm transition"
                    >
                        <Home className="w-4 h-4" /> Marketplace
                    </Link>
                </div>
            </div>
        </div>
    );
}
