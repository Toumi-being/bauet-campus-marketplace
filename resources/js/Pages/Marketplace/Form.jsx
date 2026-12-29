import { Head, router, useForm } from '@inertiajs/react';
import { Upload, Save, Trash2, Loader2 } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';

export default function Form({ product = null, categories = [], campusSpots = [] }) {
    const isEdit = Boolean(product);
    const { data, setData, post, processing, errors } = useForm({
        title: product?.title || '',
        category_id: product?.category_id || categories[0]?.id || '',
        listing_type: product?.listing_type || 'sell',
        price: product?.price ?? '',
        original_price: product?.original_price ?? '',
        is_negotiable: product?.is_negotiable ?? true,
        item_condition: product?.item_condition || 'good',
        meetup_location: product?.meetup_location || campusSpots[0] || 'BAUET Central Library',
        exchange_preference: product?.exchange_preference || '',
        description: product?.description || '',
        images: [],
    });

    const submit = (e) => {
        e.preventDefault();
        const url = isEdit ? `/products/${product.id}` : '/products';
        post(url, { forceFormData: true });
    };

    return (
        <AppLayout>
            <Head title={isEdit ? 'Edit Listing' : 'Post New Listing'} />
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
                <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8">
                    <h1 className="text-2xl font-extrabold text-slate-900">
                        {isEdit ? 'Edit Campus Listing' : 'Post a New Campus Listing'}
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        List items to sell, swap with classmates, give away for free, or request something you need on campus.
                    </p>

                    <form onSubmit={submit} className="mt-6 space-y-5">
                        {/* Listing Type Selector */}
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Listing Type</label>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                                {[
                                    { id: 'sell', label: 'For Sale' },
                                    { id: 'exchange', label: 'Exchange' },
                                    { id: 'giveaway', label: 'Free Giveaway' },
                                    { id: 'wanted', label: 'Wanted Item' },
                                ].map((t) => (
                                    <button
                                        key={t.id}
                                        type="button"
                                        onClick={() => setData('listing_type', t.id)}
                                        className={`rounded-xl py-2.5 px-3 text-xs font-bold border transition ${
                                            data.listing_type === t.id
                                                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-300'
                                        }`}
                                    >
                                        {t.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Title</label>
                            <input
                                type="text"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                placeholder="e.g., Casio fx-991EX ClassWiz Scientific Calculator"
                                required
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:bg-white focus:border-emerald-500 focus:outline-none"
                            />
                            {errors.title && <p className="mt-1 text-xs text-rose-600">{errors.title}</p>}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Category</label>
                                <select
                                    value={data.category_id}
                                    onChange={(e) => setData('category_id', e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                                >
                                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Condition</label>
                                <select
                                    value={data.item_condition}
                                    onChange={(e) => setData('item_condition', e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                                >
                                    <option value="new">Brand New</option>
                                    <option value="like_new">Like New</option>
                                    <option value="good">Good</option>
                                    <option value="fair">Fair</option>
                                    <option value="used">Used</option>
                                </select>
                            </div>
                        </div>

                        {['sell', 'wanted'].includes(data.listing_type) && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                                        {data.listing_type === 'wanted' ? 'Target Budget (৳)' : 'Price (৳)'}
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={data.price}
                                        onChange={(e) => setData('price', e.target.value)}
                                        placeholder="e.g., 1200"
                                        required
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm"
                                    />
                                    {errors.price && <p className="mt-1 text-xs text-rose-600">{errors.price}</p>}
                                </div>
                                {data.listing_type === 'sell' && (
                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                                            Original / Retail Price ৳ <span className="font-normal text-slate-400">(optional, shows % OFF)</span>
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="1"
                                            value={data.original_price}
                                            onChange={(e) => setData('original_price', e.target.value)}
                                            placeholder="e.g., 1800"
                                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm"
                                        />
                                    </div>
                                )}
                                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 sm:col-span-2">
                                    <input
                                        type="checkbox"
                                        checked={data.is_negotiable}
                                        onChange={(e) => setData('is_negotiable', e.target.checked)}
                                        className="rounded border-slate-300 text-emerald-600"
                                    />
                                    Price is negotiable on campus
                                </label>
                            </div>
                        )}

                        {data.listing_type === 'exchange' && (
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">What would you like in exchange?</label>
                                <input
                                    type="text"
                                    value={data.exchange_preference}
                                    onChange={(e) => setData('exchange_preference', e.target.value)}
                                    placeholder="e.g., Data Structures textbook, Arduino kit, or study lamp"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm"
                                />
                            </div>
                        )}

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Preferred Campus Meetup Spot</label>
                            <select
                                value={data.meetup_location}
                                onChange={(e) => setData('meetup_location', e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                            >
                                {campusSpots.map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Description</label>
                            <textarea
                                rows={4}
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                placeholder="Mention usage duration, defects (if any), included accessories, and best time to meet..."
                                required
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:bg-white focus:border-emerald-500 focus:outline-none"
                            />
                            {errors.description && <p className="mt-1 text-xs text-rose-600">{errors.description}</p>}
                        </div>

                        {/* Existing Images (Edit Mode) */}
                        {isEdit && product.images?.length > 0 && (
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Current Photos</label>
                                <div className="flex flex-wrap gap-3">
                                    {product.images.map((img) => (
                                        <div key={img.id} className="relative h-20 w-24 rounded-xl overflow-hidden border border-slate-200">
                                            <img src={img.image_path} alt="" className="h-full w-full object-cover" />
                                            <button
                                                type="button"
                                                onClick={() => router.delete(`/products/${product.id}/images/${img.id}`, { preserveScroll: true })}
                                                className="absolute top-1 right-1 rounded-lg bg-rose-600 p-1 text-white hover:bg-rose-700"
                                                title="Remove photo"
                                            >
                                                <Trash2 className="w-3 h-3" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Multi Image Upload */}
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                                Upload Photos (Up to 5 images • JPG, PNG, WEBP • Max 2MB each)
                            </label>
                            <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 cursor-pointer hover:border-emerald-400 hover:bg-emerald-50/30 transition">
                                <Upload className="w-7 h-7 text-slate-400 mb-2" />
                                <span className="text-sm font-semibold text-slate-700">
                                    {data.images.length > 0 ? `${data.images.length} photo(s) selected` : 'Click to select product photos'}
                                </span>
                                <input
                                    type="file"
                                    multiple
                                    accept="image/jpeg,image/png,image/webp"
                                    className="hidden"
                                    onChange={(e) => setData('images', Array.from(e.target.files).slice(0, 5))}
                                />
                            </label>
                            {errors.images && <p className="mt-1 text-xs text-rose-600">{errors.images}</p>}
                            {errors['images.0'] && <p className="mt-1 text-xs text-rose-600">{errors['images.0']}</p>}
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-7 py-3 text-sm font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 disabled:opacity-60 transition"
                        >
                            {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            {isEdit ? 'Save Changes' : 'Publish Listing'}
                        </button>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
