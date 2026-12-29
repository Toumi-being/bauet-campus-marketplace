import { useEffect, useState } from 'react';

const DICT = {
    en: {
        searchPlaceholder: 'Search textbooks, calculators, bicycles, hall items...',
        searchMobile: 'Search BAUET books, gadgets, bikes...',
        swap: 'Swap',
        postItem: 'Post Item',
        marketplace: 'Marketplace',
        categories: 'Categories',
        filter: 'Filter',
        all: 'All',
        forSale: 'For Sale',
        free: 'Free',
        wanted: 'Wanted',
        home: 'Home',
        requests: 'Requests',
        sell: 'Sell',
        inbox: 'Inbox',
        account: 'Account',
        cart: 'Cart',
        help: 'Help & FAQ',
        safety: 'Safety Guide',
    },
    bn: {
        searchPlaceholder: 'বই, ক্যালকুলেটর, সাইকেল, হলের জিনিস খুঁজুন...',
        searchMobile: 'বই, গ্যাজেট, সাইকেল খুঁজুন...',
        swap: 'বদলান',
        postItem: 'পোস্ট করুন',
        marketplace: 'মার্কেটপ্লেস',
        categories: 'ক্যাটাগরি',
        filter: 'ফিল্টার',
        all: 'সব',
        forSale: 'বিক্রি',
        free: 'ফ্রি',
        wanted: 'চাই',
        home: 'হোম',
        requests: 'রিকোয়েস্ট',
        sell: 'বিক্রি',
        inbox: 'ইনবক্স',
        account: 'অ্যাকাউন্ট',
        cart: 'কার্ট',
        help: 'হেল্প ও FAQ',
        safety: 'নিরাপত্তা গাইড',
    },
};

export function useAppPreferences() {
    const [dark, setDark] = useState(() => {
        if (typeof window === 'undefined') return false;
        return localStorage.getItem('bx_theme') === 'dark';
    });

    const [lang, setLang] = useState(() => {
        if (typeof window === 'undefined') return 'en';
        return localStorage.getItem('bx_lang') === 'bn' ? 'bn' : 'en';
    });

    useEffect(() => {
        if (typeof document === 'undefined') return;
        document.documentElement.classList.toggle('dark', dark);
        localStorage.setItem('bx_theme', dark ? 'dark' : 'light');
    }, [dark]);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        localStorage.setItem('bx_lang', lang);
    }, [lang]);

    const t = (key) => DICT[lang]?.[key] ?? DICT.en[key] ?? key;

    return {
        dark,
        toggleDark: () => setDark((v) => !v),
        lang,
        toggleLang: () => setLang((v) => (v === 'en' ? 'bn' : 'en')),
        t,
    };
}
