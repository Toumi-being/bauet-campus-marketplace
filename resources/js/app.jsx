import { createRoot } from 'react-dom/client';
import { createInertiaApp } from '@inertiajs/react';
import SplashIntro from '@/Components/SplashIntro';

const appName = import.meta.env.VITE_APP_NAME || 'BAUET Campus Marketplace';

createInertiaApp({
    title: (title) => (title ? `${title} — ${appName}` : appName),
    resolve: (name) => {
        const pages = import.meta.glob('./Pages/**/*.jsx', { eager: true });
        const page = pages[`./Pages/${name}.jsx`];
        if (!page) {
            throw new Error(`Inertia page not found: ./Pages/${name}.jsx`);
        }
        return page;
    },
    setup({ el, App, props }) {
        createRoot(el).render(
            <>
                <SplashIntro />
                <App {...props} />
            </>
        );
    },
    progress: {
        color: '#6537EB',
        showSpinner: false,
    },
});

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
}
