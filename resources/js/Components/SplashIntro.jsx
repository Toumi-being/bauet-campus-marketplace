import { useEffect } from 'react';

/**
 * Coordinates smooth dismissal of the instant 0ms HTML opening logo & loader (#bx-opening-loader)
 * once the React app finishes hydrating, guaranteeing at least 1.4s of smooth opening animation
 * with zero blank white screen and zero double-splash flash.
 */
export default function SplashIntro() {
    useEffect(() => {
        if (typeof window === 'undefined') return;
        const el = document.getElementById('bx-opening-loader');
        if (!el) return;

        const startedAt = window.__bxLoaderStart || Date.now();
        const elapsed = Date.now() - startedAt;
        const minDuration = 1400;
        const remaining = Math.max(250, minDuration - elapsed);

        const hideTimer = setTimeout(() => {
            el.classList.add('bx-hide');
            setTimeout(() => {
                if (el.parentNode) el.parentNode.removeChild(el);
            }, 460);
        }, remaining);

        return () => clearTimeout(hideTimer);
    }, []);

    return null;
}
