import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { HelpCircle, ShieldCheck, Info, MapPin, MessageSquare, CheckCircle2, ChevronDown } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';

const FAQS = [
    {
        q: 'Who can buy, sell, or swap on BAUETExchange?',
        a: 'Only verified students and staff with an official @bauet.ac.bd email and valid BAUET Student ID can post items, send requests, or message sellers. Guests can browse listings freely.',
    },
    {
        q: 'How does payment work? Are bKash and Nagad supported?',
        a: 'You can pay via bKash, Nagad, Bank/Card gateway, or choose Cash on Campus Meetup. After the seller accepts your request, open Transactions to submit payment and confirm handoff.',
    },
    {
        q: 'How does Item Swap / Exchange work?',
        a: 'On any Swap or For Sale listing, click "Propose Product Exchange", select one of your own active listings, pick a campus meetup spot, and send the swap proposal.',
    },
    {
        q: 'What if I forget my password?',
        a: 'Click "Forgot password?" on the Sign In page and enter your @bauet.ac.bd email or Student ID to generate an instant secure password reset link.',
    },
    {
        q: 'How do I report a suspicious listing or spammer?',
        a: 'Open the product page and click "Report suspicious listing". BAUET campus admins review all reports in the moderation queue and can remove listings or suspend accounts.',
    },
];

const SAFETY_TIPS = [
    'Always meet in public, well-lit BAUET campus spots: Central Library, BAUET Cafeteria, Academic Building Lobby, or Hall Gates.',
    'Inspect electronics, books, and lab kits thoroughly before confirming Campus Handoff or handing over cash.',
    'Keep negotiations inside BAUETExchange Inbox so there is a clear record in case of any dispute.',
    'Verify the student’s Verified BAUET badge, Department, Batch, and past Campus Reviews before high-value deals.',
    'Never share your bKash/Nagad PIN or OTP with anyone — legitimate buyers/sellers never ask for OTPs.',
];

export default function Help({ section = 'help' }) {
    const [tab, setTab] = useState(section === 'about' ? 'about' : section === 'safety' ? 'safety' : 'faq');
    const [openIdx, setOpenIdx] = useState(0);

    return (
        <AppLayout>
            <Head title="Help Center, FAQ & Campus Safety" />
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-6">
                    <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#333333]">
                        BAUETExchange <span className="text-gradient-unx">Help &amp; Safety</span>
                    </h1>
                    <p className="text-sm text-[#666666] mt-1">
                        Everything you need to buy, sell, swap, and stay safe inside Qadirabad Cantonment campus.
                    </p>
                </div>

                {/* Tabs */}
                <div className="flex flex-wrap gap-2 mb-6">
                    {[
                        { id: 'faq', label: 'FAQ & Help', Icon: HelpCircle },
                        { id: 'safety', label: 'Campus Safety Guide', Icon: ShieldCheck },
                        { id: 'about', label: 'About & Contact', Icon: Info },
                    ].map(({ id, label, Icon }) => (
                        <button
                            key={id}
                            type="button"
                            onClick={() => setTab(id)}
                            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                                tab === id
                                    ? 'bg-gradient-unx-purple text-white shadow-sm'
                                    : 'bg-white border border-slate-200 text-[#333333]'
                            }`}
                        >
                            <Icon className="w-4 h-4" /> {label}
                        </button>
                    ))}
                </div>

                {tab === 'faq' && (
                    <div className="space-y-3">
                        {FAQS.map((item, idx) => (
                            <div key={idx} className="card-unx overflow-hidden">
                                <button
                                    type="button"
                                    onClick={() => setOpenIdx(openIdx === idx ? -1 : idx)}
                                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4"
                                >
                                    <span className="font-bold text-sm text-[#333333]">{item.q}</span>
                                    <ChevronDown className={`w-4 h-4 text-[#6537EB] shrink-0 transition-transform ${openIdx === idx ? 'rotate-180' : ''}`} />
                                </button>
                                {openIdx === idx && (
                                    <div className="px-5 pb-4 text-sm text-[#666666] border-t border-slate-100 pt-3 leading-relaxed">
                                        {item.a}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {tab === 'safety' && (
                    <div className="card-unx feature-bar-top p-6 space-y-4">
                        <div className="flex items-center gap-2 text-emerald-700 font-extrabold text-base">
                            <ShieldCheck className="w-5 h-5" /> 5 Golden Rules for Safe BAUET Campus Deals
                        </div>
                        <ul className="space-y-3">
                            {SAFETY_TIPS.map((tip, i) => (
                                <li key={i} className="flex items-start gap-2.5 text-sm text-[#333333]">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                    <span>{tip}</span>
                                </li>
                            ))}
                        </ul>
                        <div className="rounded-2xl bg-[#6537EB]/8 p-4 text-xs text-[#333333] flex items-center gap-2.5">
                            <MapPin className="w-5 h-5 text-[#6537EB] shrink-0" />
                            <span>
                                <strong>Recommended Safe Zones:</strong> BAUET Central Library, BAUET Cafeteria, Academic Building Lobby, Boral Hall Gate, Bonolota Hall Gate, Main Gate.
                            </span>
                        </div>
                    </div>
                )}

                {tab === 'about' && (
                    <div className="card-unx p-6 space-y-4 text-sm text-[#333333] leading-relaxed">
                        <h2 className="font-display text-lg font-extrabold">About BAUETExchange</h2>
                        <p>
                            <strong>BAUETExchange</strong> is the dedicated campus C2C marketplace built exclusively for students of
                            <strong> Bangladesh Army University of Engineering &amp; Technology (BAUET)</strong>, Qadirabad Cantonment, Natore.
                        </p>
                        <p>
                            Students can buy and sell textbooks, calculators, lab gear, electronics, bicycles, and dorm essentials, swap items directly,
                            share free giveaways with juniors, or post wanted requests — all backed by verified <code>@bauet.ac.bd</code> identities.
                        </p>
                        <div className="rounded-2xl bg-[#F8F9FA] border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                                <div className="font-bold text-[#333333]">Need Campus Admin Support?</div>
                                <div className="text-xs text-[#666666]">Email: admin@bauet.ac.bd • BAUET Admin Building, Qadirabad Cantonment</div>
                            </div>
                            <Link href="/marketplace" className="btn-unx-primary px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5">
                                <MessageSquare className="w-3.5 h-3.5" /> Back to Marketplace
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
