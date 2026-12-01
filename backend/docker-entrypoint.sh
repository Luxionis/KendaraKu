#!/bin/sh
set -e

# Salin .env jika belum ada
if [ ! -f /var/www/html/.env ]; then
    echo "Creating .env from .env.example..."
    cp /var/www/html/.env.example /var/www/html/.env
fi

# Pastikan dependencies composer terinstal
if [ ! -f /var/www/html/vendor/autoload.php ]; then
    echo "Installing Composer dependencies (first time)..."
    composer install --no-interaction --prefer-dist
fi

# Generate APP_KEY otomatis jika belum ada
if ! grep -q "APP_KEY=base64:" /var/www/html/.env 2>/dev/null; then
    echo "Generating Application Key..."
    php artisan key:generate --force || true
fi

# Buat symbolic link storage jika belum ada
if [ ! -L /var/www/html/public/storage ]; then
    echo "Creating storage symlink..."
    php artisan storage:link || true
fi

# Jalankan migrasi database otomatis agar tabel selalu siap
echo "Running database migrations..."
php artisan migrate --force || true

# Jalankan seeder awal jika tabel categories masih kosong
if [ "$(php artisan tinker --execute='echo \App\Models\Category::count();' 2>/dev/null | tail -n 1)" = "0" ]; then
    echo "Seeding initial database..."
    php artisan db:seed --force || true
fi

# Jalankan command utama
exec "$@"
