<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="scroll-smooth">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="csrf-token" content="{{ csrf_token() }}" />
    <meta name="theme-color" content="#6537eb" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="default" />
    <meta name="apple-mobile-web-app-title" content="BAUETExchange" />
    <link rel="manifest" href="/manifest.webmanifest?v=4" />
    <link rel="shortcut icon" type="image/svg+xml" href="/pwa-icons/logo.svg?v=4" />
    <link rel="icon" type="image/svg+xml" href="/pwa-icons/logo.svg?v=4" />
    <link rel="apple-touch-icon" sizes="180x180" href="/pwa-icons/apple-touch-icon.png?v=4" />
    <link rel="icon" type="image/png" sizes="192x192" href="/pwa-icons/icon-192.png?v=4" />
    <title inertia>{{ config('app.name', 'BAUET Exchange — Campus Marketplace') }}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
        href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800&family=Poppins:wght@600;700;800;900&display=swap"
        rel="stylesheet"
    />
    <style>
        #bx-opening-loader {
            position: fixed;
            inset: 0;
            z-index: 9999;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, #f7f9f8 0%, #ffffff 50%, #f3f8f6 100%);
            font-family: 'Poppins', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            transition: opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1), transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
            user-select: none;
            cursor: pointer;
        }
        #bx-opening-loader.bx-dark {
            background: linear-gradient(135deg, #0f0b1e 0%, #171130 50%, #0e1e1a 100%);
            color: #ffffff;
        }
        #bx-opening-loader.bx-hide {
            opacity: 0;
            transform: scale(1.04);
            pointer-events: none;
        }
        .bx-ring-path {
            stroke-dasharray: 770;
            stroke-dashoffset: 770;
            animation: bxDrawRing 1.05s cubic-bezier(0.22, 1, 0.36, 1) forwards;
            transform-origin: center;
            transform: rotate(-90deg);
        }
        .bx-emblem-pop {
            transform-origin: center;
            animation: bxPop 0.65s cubic-bezier(0.34, 1.56, 0.64, 1) 0.1s both;
        }
        .bx-leaf-pop {
            transform-origin: 58px 34px;
            animation: bxLeaf 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) 0.3s both;
        }
        .bx-dot-pop {
            transform-origin: 88px 58px;
            animation: bxPop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) 0.42s both, bxFloat 2.4s ease-in-out 0.95s infinite;
        }
        .bx-fade-up {
            animation: bxFadeUp 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.38s both;
        }
        .bx-bar-track {
            width: 150px;
            height: 4px;
            border-radius: 999px;
            background: rgba(101, 55, 235, 0.14);
            overflow: hidden;
            margin-top: 18px;
        }
        .bx-bar-fill {
            height: 100%;
            width: 45%;
            border-radius: 999px;
            background: linear-gradient(90deg, #6537eb, #10b981, #fa5a39);
            animation: bxSlide 1.15s ease-in-out infinite;
        }
        @keyframes bxDrawRing { to { stroke-dashoffset: 0; } }
        @keyframes bxPop { 0% { opacity: 0; transform: scale(0.4); } 100% { opacity: 1; transform: scale(1); } }
        @keyframes bxLeaf { 0% { opacity: 0; transform: scale(0) rotate(-25deg); } 100% { opacity: 1; transform: scale(1) rotate(0deg); } }
        @keyframes bxFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
        @keyframes bxFadeUp { 0% { opacity: 0; transform: translateY(12px); } 100% { opacity: 1; transform: translateY(0); } }
        @keyframes bxSlide { 0% { transform: translateX(-110%); } 100% { transform: translateX(260%); } }
    </style>
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.jsx'])
    <script>
        window.__bxDeferredPrompt = null;
        window.addEventListener('beforeinstallprompt', function (e) {
            e.preventDefault();
            window.__bxDeferredPrompt = e;
            window.dispatchEvent(new CustomEvent('bx:install-ready'));
        });
    </script>
    @inertiaHead
</head>
<body class="bg-white text-[#333333] antialiased selection:bg-[#6537EB]/15 selection:text-[#6537EB]">
    <!-- Instant 0ms Opening Logo & Loading Screen (shows immediately before JS loads) -->
    <div id="bx-opening-loader" onclick="this.classList.add('bx-hide'); setTimeout(() => this.remove(), 450);">
        <div style="position:relative;display:flex;align-items:center;justify-content:center;width:210px;height:210px;">
            <svg viewBox="0 0 260 260" width="210" height="210" fill="none" style="position:absolute;inset:0;">
                <circle class="bx-ring-path" cx="130" cy="130" r="122" stroke="rgba(101,55,235,0.22)" stroke-width="2" stroke-linecap="round" />
            </svg>
            <svg viewBox="0 0 120 120" width="112" height="112" fill="none">
                <defs>
                    <linearGradient id="bxInitBody" x1="18" y1="22" x2="92" y2="104" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stop-color="#5B2CE0" />
                        <stop offset="100%" stop-color="#8B2CE0" />
                    </linearGradient>
                    <linearGradient id="bxInitLeaf" x1="50" y1="8" x2="88" y2="38" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stop-color="#34D399" />
                        <stop offset="100%" stop-color="#10B981" />
                    </linearGradient>
                </defs>
                <g class="bx-emblem-pop">
                    <path d="M34 40 C34 35.5 37.5 32 42 32 L63 32 C74 32 82 38.5 82 47.5 C82 51.5 80.2 54.8 77.2 57.2 C72.5 58.2 69 62.2 69 67.2 C69 72.5 72.8 76.7 77.8 77.5 C81.8 80.3 84 84.4 84 89.2 C84 98.5 75.5 104 63.5 104 L42 104 C37.5 104 34 100.5 34 96 Z" fill="url(#bxInitBody)" />
                    <rect x="47" y="44" width="16" height="13" rx="6.5" fill="#F7F9F8" />
                    <rect x="47" y="70" width="19" height="19" rx="7.5" fill="#F7F9F8" />
                </g>
                <g class="bx-leaf-pop">
                    <path d="M57 32 C50 28 45 21 47 14 C54 15 59 22 59 31 Z" fill="#34D399" />
                    <path d="M59 32 C61 20 71 12 85 13 C82 26 72 34 59 34 Z" fill="url(#bxInitLeaf)" />
                </g>
                <circle class="bx-dot-pop" cx="88" cy="58" r="8.5" fill="#FA5A39" />
            </svg>
        </div>
        <div class="bx-fade-up" style="text-align:center;margin-top:12px;">
            <div style="font-size:28px;font-weight:900;letter-spacing:-0.02em;line-height:1.1;">
                <span style="color:#2B1B5A;">BAUET</span><span style="background:linear-gradient(135deg,#6537eb,#b033db,#fa5a39);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">Exchange</span>
            </div>
            <div style="margin-top:6px;font-size:11px;font-weight:700;letter-spacing:0.22em;color:#64748b;text-transform:uppercase;">
                BUY &bull; SELL &bull; SWAP &bull; LOADING
            </div>
            <div class="bx-bar-track" style="margin-left:auto;margin-right:auto;">
                <div class="bx-bar-fill"></div>
            </div>
        </div>
    </div>
    <script>
        (function () {
            var el = document.getElementById('bx-opening-loader');
            if (!el) return;
            if (localStorage.getItem('bx_theme') === 'dark') {
                el.classList.add('bx-dark');
            }
            window.__bxLoaderStart = Date.now();
        })();
    </script>
    @inertia
</body>
</html>
