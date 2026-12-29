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
    @inertia
</body>
</html>
