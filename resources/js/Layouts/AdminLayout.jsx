import { Link, router, usePage } from '@inertiajs/react';
import {
    LayoutDashboard,
    Users,
    FolderKanban,
    Flag,
    ArrowLeftRight,
    Activity,
    Store,
    LogOut,
    Shield,
    Megaphone,
} from 'lucide-react';
import FlashToast from '@/Components/FlashToast';

const NAV_ITEMS = [
    { href: '/admin', label: 'Overview', Icon: LayoutDashboard },
    { href: '/admin/users', label: 'Students', Icon: Users },
    { href: '/admin/categories', label: 'Categories', Icon: FolderKanban },
    { href: '/admin/announcements', label: 'Banners & Promos', Icon: Megaphone },
    { href: '/admin/reports', label: 'Reports & Moderation', Icon: Flag },
    { href: '/admin/transactions', label: 'Transactions', Icon: ArrowLeftRight },
    { href: '/admin/logs', label: 'Activity Logs', Icon: Activity },
];

export default function AdminLayout({ children, title = 'Admin Console' }) {
    const { url, props } = usePage();
    const user = props.auth?.user;

    return (
        <div className="min-h-screen bg-[#F8F9FA] flex flex-col lg:flex-row">
            <FlashToast />

            {/* UniExchange Dark Charcoal Sidebar (#1A1A1A) */}
            <aside className="lg:w-64 bg-[#1A1A1A] text-white/80 flex flex-col shrink-0">
                <div className="h-[70px] px-5 flex items-center gap-3 border-b border-white/10">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-unx-purple text-white">
                        <Shield className="w-5 h-5" />
                    </div>
                    <div className="leading-tight">
                        <div className="font-display text-sm font-extrabold text-gradient-unx">BAUET Admin</div>
                        <div className="text-[11px] text-white/50">Campus Moderation</div>
                    </div>
                </div>

                <nav className="flex-1 p-3 space-y-1 overflow-x-auto flex lg:flex-col gap-1 no-scrollbar">
                    {NAV_ITEMS.map(({ href, label, Icon }) => {
                        const active = url === href || (href !== '/admin' && url.startsWith(href));
                        return (
                            <Link
                                key={href}
                                href={href}
                                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition ${
                                    active
                                        ? 'bg-gradient-unx-purple text-white shadow-md shadow-[#6537EB]/30'
                                        : 'text-white/70 hover:bg-white/8 hover:text-white'
                                }`}
                            >
                                <Icon className="w-4 h-4 shrink-0" />
                                {label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-3 border-t border-white/10 space-y-1">
                    <Link
                        href="/marketplace"
                        className="flex items-center gap-2.5 px-4 py-2 rounded-full text-sm text-white/75 hover:bg-white/8 hover:text-white"
                    >
                        <Store className="w-4 h-4" /> Back to Marketplace
                    </Link>
                    <button
                        type="button"
                        onClick={() => router.post('/logout')}
                        className="w-full flex items-center gap-2.5 px-4 py-2 rounded-full text-sm text-[#FC7152] hover:bg-[#FA5A39]/15"
                    >
                        <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                </div>
            </aside>

            {/* Main */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-[70px] bg-white border-b border-slate-200/80 px-6 flex items-center justify-between">
                    <h1 className="font-display text-lg font-extrabold text-[#333333]">{title}</h1>
                    <div className="text-xs font-semibold text-[#666666]">
                        Signed in as <span className="text-[#6537EB] font-bold">{user?.full_name}</span>
                    </div>
                </header>
                <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
            </div>
        </div>
    );
}
