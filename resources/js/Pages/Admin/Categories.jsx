import { Head, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

export default function AdminCategories({ categories = [] }) {
    const { data, setData, post, processing, reset, errors } = useForm({
        name: '',
        description: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/admin/categories', { onSuccess: () => reset() });
    };

    return (
        <AdminLayout title="Manage Product Categories">
            <Head title="Admin — Categories" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm h-fit">
                    <h2 className="text-base font-extrabold text-slate-900 mb-4">Add New Category</h2>
                    <form onSubmit={submit} className="space-y-3.5">
                        <div>
                            <label className="block text-xs font-bold text-slate-600 mb-1">Category Name</label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                required
                                placeholder="e.g., Stationery & Art"
                                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                            />
                            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-600 mb-1">Description</label>
                            <textarea
                                rows={2}
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                            />
                        </div>
                        <button type="submit" disabled={processing} className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-700">
                            Create Category
                        </button>
                    </form>
                </div>

                <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-200 shadow-sm divide-y divide-slate-100">
                    {categories.map((cat) => (
                        <div key={cat.id} className="p-4 flex items-center justify-between gap-4">
                            <div>
                                <div className="font-bold text-sm text-slate-900">{cat.name}</div>
                                <div className="text-xs text-slate-500">{cat.description || cat.slug} • {cat.products_count} listings</div>
                            </div>
                            <button
                                type="button"
                                onClick={() => router.post(`/admin/categories/${cat.id}/toggle`, {}, { preserveScroll: true })}
                                className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                                    cat.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                                }`}
                            >
                                {cat.is_active ? 'Active' : 'Disabled'}
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </AdminLayout>
    );
}
