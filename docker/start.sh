#!/usr/bin/env bash
set -e

PORT="${PORT:-10000}"
sed -i "s/Listen 80/Listen ${PORT}/g" /etc/apache2/ports.conf
sed -i "s/:80/:${PORT}/g" /etc/apache2/sites-available/000-default.conf

cd /var/www/html

# Ensure APP_KEY is always a valid 32-byte base64 key for AES-256-CBC
if [ -n "${APP_KEY:-}" ] && [[ "${APP_KEY}" != base64:* ]]; then
    export APP_KEY="base64:$(php -r 'echo base64_encode(hash("sha256", getenv("APP_KEY"), true));')"
fi

# Fast zero-DB-latency session & local file cache (all user/marketplace data stays permanent in Supabase PostgreSQL)
export SESSION_DRIVER=cookie
export CACHE_STORE=file

php artisan storage:link --force || true
mkdir -p storage/app/public/uploads/products
if [ -d public/demo-images ]; then
    cp -n public/demo-images/*.svg storage/app/public/uploads/products/ 2>/dev/null || true
fi
php artisan optimize:clear || true

# Cache config, routes, and views for maximum PHP response speed
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Run migrations safely against persistent Supabase PostgreSQL (never wipes existing data!)
php artisan migrate --force
php artisan db:seed --class=DatabaseSeeder --force

# Seed initial BAUET demo listings only if the database has zero products
PRODUCT_COUNT=$(php artisan tinker --execute="echo App\Models\Product::count();" 2>/dev/null | tr -dc '0-9')
if [ "${PRODUCT_COUNT:-0}" = "0" ]; then
    php artisan db:seed --class=DemoDataSeeder --force || true
fi

exec apache2-foreground
