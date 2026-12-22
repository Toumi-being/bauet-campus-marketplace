#!/usr/bin/env bash
set -e

PORT="${PORT:-10000}"
sed -i "s/Listen 80/Listen ${PORT}/g" /etc/apache2/ports.conf
sed -i "s/:80/:${PORT}/g" /etc/apache2/sites-available/000-default.conf

cd /var/www/html

php artisan storage:link --force || true
php artisan config:clear || true
php artisan route:clear || true
php artisan view:clear || true

# Run migrations safely against persistent Supabase PostgreSQL (never wipes existing data!)
php artisan migrate --force
php artisan db:seed --class=DatabaseSeeder --force

exec apache2-foreground
