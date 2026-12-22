import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Send, MessageSquare } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';

export default function MessagesIndex({ conversations = [], activePartner = null, thread = [], contextProduct = null }) {
    const me = usePage().props.auth?.user;
    const { data, setData, post, processing, reset } = useForm({
        receiver_id: activePartner?.id || '',
        product_id: contextProduct?.id || '',
        body: '',
    });

    const send = (e) => {
        e.preventDefault();
        if (!activePartner) return;
        post('/messages', {
            preserveScroll: true,
            onSuccess: () => reset('body'),
        });
    };

    return (
        <AppLayout>
            <Head title="Campus Messages" />
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <h1 className="text-2xl font-extrabold text-slate-900 mb-5">Student Inbox</h1>

                <div className="grid grid-cols-1 md:grid-cols-12 rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden min-h-[520px]">
                    {/* Conversation List */}
                    <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-slate-200 divide-y divide-slate-100">
                        {conversations.length === 0 && !activePartner ? (
                            <div className="p-8 text-center text-sm text-slate-500">
                                No conversations yet. Open any product and click <strong>Message</strong> to chat with a student.
                            </div>
                        ) : (
                            conversations.map((c) => (
                                <Link
                                    key={c.partner.id}
                                    href={`/messages?with=${c.partner.id}`}
                                    className={`flex items-center justify-between gap-3 p-4 hover:bg-slate-50 transition ${
                                        activePartner?.id === c.partner.id ? 'bg-emerald-50/70' : ''
                                    }`}
                                >
                                    <div className="min-w-0">
                                        <div className="font-bold text-sm text-slate-900 truncate">{c.partner.full_name}</div>
                                        <div className="text-xs text-slate-500 truncate mt-0.5">{c.last_message}</div>
                                    </div>
                                    {c.unread > 0 && (
                                        <span className="h-5 min-w-5 px-1.5 rounded-full bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center">
                                            {c.unread}
                                        </span>
                                    )}
                                </Link>
                            ))
                        )}
                    </div>

                    {/* Active Thread */}
                    <div className="md:col-span-8 flex flex-col">
                        {!activePartner ? (
                            <div className="flex-1 flex flex-col items-center justify-center p-10 text-slate-400">
                                <MessageSquare className="w-12 h-12 mb-2 opacity-50" />
                                <p className="text-sm font-medium">Select a conversation to start chatting</p>
                            </div>
                        ) : (
                            <>
                                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
                                    <div>
                                        <Link href={`/students/${activePartner.id}`} className="font-extrabold text-slate-900 hover:text-emerald-700">
                                            {activePartner.full_name}
                                        </Link>
                                        <div className="text-xs text-slate-500">{activePartner.department}</div>
                                    </div>
                                    {contextProduct && (
                                        <Link href={`/products/${contextProduct.slug}`} className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                                            Re: {contextProduct.title}
                                        </Link>
                                    )}
                                </div>

                                <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[380px] bg-slate-50/40">
                                    {thread.length === 0 ? (
                                        <div className="text-center text-xs text-slate-400 py-8">Start the conversation below!</div>
                                    ) : (
                                        thread.map((m) => {
                                            const mine = m.sender_id === me?.id;
                                            return (
                                                <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                                                    <div className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm ${
                                                        mine ? 'bg-emerald-600 text-white rounded-br-sm' : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                                                    }`}>
                                                        {m.product && (
                                                            <div className={`text-[11px] font-bold mb-1 ${mine ? 'text-emerald-100' : 'text-emerald-700'}`}>
                                                                Item: {m.product.title}
                                                            </div>
                                                        )}
                                                        <p className="whitespace-pre-line">{m.body}</p>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>

                                <form onSubmit={send} className="p-4 border-t border-slate-200 bg-white flex gap-2">
                                    <input
                                        type="text"
                                        value={data.body}
                                        onChange={(e) => setData('body', e.target.value)}
                                        placeholder={`Message ${activePartner.full_name}...`}
                                        required
                                        className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:bg-white focus:border-emerald-500 focus:outline-none"
                                    />
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                                    >
                                        <Send className="w-4 h-4" /> Send
                                    </button>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
