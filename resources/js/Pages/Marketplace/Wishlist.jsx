import { Head, Link } from '@inertiajs/react';
import { Heart } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import ProductCard from '@/Components/ProductCard';

export default function Wishlist({ products = [] }) {
    return (
        <AppLayout>
            <Head title="My Wishlist" />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-6">
                    <h1 className="text-2xl font-extrabold text-slate-900">Saved Wishlist ({products.length})</h1>
                    <p className="text-sm text-slate-500 mt-1">Keep track of campus items you want to buy or swap later.</p>
                </div>

                {products.length === 0 ? (
                    <div className="rounded-3xl bg-white border border-slate-200 p-14 text-center">
                        <Heart className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                        <h2 className="text-lg font-bold text-slate-900">Your wishlist is empty</h2>
                        <p className="text-sm text-slate-500 mt-1 mb-5">Tap the heart icon on any listing to save it here.</p>
                        <Link href="/marketplace" className="inline-flex rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700">
                            Explore Campus Marketplace
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {products.map((p, idx) => <ProductCard key={p.id} product={p} index={idx} />)}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
