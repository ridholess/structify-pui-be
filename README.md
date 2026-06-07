# 🎓 Structify — TOEFL Practice Platform (Backend)

Backend application built with **Laravel 13**, **Inertia.js**, **React**, and **PostgreSQL**.

---

## 📋 Prerequisites

Pastikan semua tools berikut sudah terinstall di sistem kamu sebelum memulai.

| Tool            | Versi Minimum | Cek Versi              |
| --------------- | ------------- | ---------------------- |
| PHP             | 8.3+          | `php -v`               |
| Composer        | 2.x           | `composer -V`          |
| PostgreSQL      | 15+           | `psql --version`       |
| Node.js / Bun   | Node 20+ / Bun 1.x | `node -v` / `bun -v` |
| Git             | 2.x           | `git --version`        |

---

## 🛠️ Step 1 — Install PHP (Windows)

### Opsi A: Menggunakan XAMPP (Mudah)
1. Download XAMPP dari [https://www.apachefriends.org](https://www.apachefriends.org)
2. Install dan pastikan centang **PHP**
3. Tambahkan `C:\xampp\php` ke **System Environment Variable PATH**
4. Buka terminal baru dan verifikasi:
   ```bash
   php -v
   ```

### Opsi B: Standalone PHP
1. Download PHP dari [https://windows.php.net/download](https://windows.php.net/download) (pilih **VS17 x64 Thread Safe**)
2. Extract ke `C:\php`
3. Rename `php.ini-development` menjadi `php.ini`
4. Buka `php.ini` dan aktifkan extension yang dibutuhkan (hapus `;` di depan):
   ```ini
   extension=pdo_pgsql
   extension=pgsql
   extension=mbstring
   extension=openssl
   extension=fileinfo
   extension=curl
   extension=zip
   ```
5. Tambahkan `C:\php` ke **System Environment Variable PATH**

> ⚠️ **Penting:** Extension `pdo_pgsql` dan `pgsql` **wajib diaktifkan** karena project ini menggunakan PostgreSQL.

---

## 🛠️ Step 2 — Install Composer

1. Download installer dari [https://getcomposer.org/download](https://getcomposer.org/download)
2. Jalankan installer, arahkan ke lokasi `php.exe`
3. Verifikasi:
   ```bash
   composer -V
   ```

---

## 🛠️ Step 3 — Install Node.js & Bun

### Install Node.js
1. Download dari [https://nodejs.org](https://nodejs.org) (pilih **LTS**)
2. Install dengan pengaturan default

### Install Bun (Recommended — digunakan di project ini)
```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```

Verifikasi:
```bash
node -v
bun -v
```

---

## 🛠️ Step 4 — Install & Setup PostgreSQL

### 4.1 Install PostgreSQL

1. Download dari [https://www.postgresql.org/download/windows](https://www.postgresql.org/download/windows)
2. Jalankan installer:
   - Pilih komponen: **PostgreSQL Server**, **pgAdmin 4**, **Command Line Tools**
   - Set password untuk user `postgres` (ingat password ini!)
   - Port default: `5432`
3. Tambahkan `C:\Program Files\PostgreSQL\<versi>\bin` ke **System Environment Variable PATH**
4. Verifikasi:
   ```bash
   psql --version
   ```

### 4.2 Buat Database

Buka terminal dan jalankan:

```bash
psql -U postgres
```

Masukkan password yang sudah diset saat install, lalu buat database:

```sql
CREATE DATABASE structify_db;
\q
```

Atau jika menggunakan **pgAdmin 4**:
1. Buka pgAdmin 4
2. Klik kanan pada **Databases** → **Create** → **Database**
3. Isi nama: `structify_db`
4. Klik **Save**

---

## 🚀 Step 5 — Setup Project

### 5.1 Clone Repository

```bash
git clone <repository-url>
cd structify-be
```

### 5.2 Install PHP Dependencies

```bash
composer install
```

### 5.3 Install Node Dependencies

```bash
bun install
# atau jika tidak pakai bun:
# npm install
```

### 5.4 Setup Environment File

```bash
cp .env.example .env
```

Buka file `.env` dan ubah konfigurasi database:

```env
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=structify_db
DB_USERNAME=postgres
DB_PASSWORD=<password_postgresql_kamu>
```

> 💡 Ganti `<password_postgresql_kamu>` dengan password yang kamu set saat install PostgreSQL.

### 5.5 Generate Application Key

```bash
php artisan key:generate
```

---

## 🗃️ Step 6 — Migrasi & Seed Database

### 6.1 Jalankan Migrasi

```bash
php artisan migrate
```

Ini akan membuat semua tabel yang dibutuhkan:
- `users` — Data pengguna
- `modules` — Modul TOEFL
- `questions` — Soal-soal
- `quiz_sessions` — Sesi kuis
- `user_answers` — Jawaban user
- `personal_access_tokens` — Token API (Sanctum)
- `sessions`, `cache`, `jobs` — Tabel infrastruktur Laravel

### 6.2 Jalankan Seeder (Opsional)

```bash
php artisan db:seed
```

Ini akan membuat user default:
- **Email:** `test@example.com`
- **Password:** `password`

### 6.3 Buat Admin User (Opsional)

Untuk membuat akun admin, jalankan:

```bash
php artisan tinker
```

Lalu ketik:

```php
App\Models\User::create([
    'name' => 'Admin',
    'email' => 'admin@toefl.com',
    'password' => 'admin1234',
    'role' => 'admin',
    'email_verified_at' => now(),
]);
```

Ketik `exit` untuk keluar dari tinker.

---

## ▶️ Step 7 — Menjalankan Aplikasi

### Opsi A: Jalankan Semua Sekaligus (Recommended)

```bash
composer dev
```

Ini akan menjalankan secara bersamaan:
- 🌐 Laravel Server → `http://127.0.0.1:8000`
- 📮 Queue Worker
- ⚡ Vite Dev Server

### Opsi B: Jalankan Terpisah (di terminal berbeda)

**Terminal 1 — Laravel Server:**
```bash
php artisan serve
```

**Terminal 2 — Vite Dev Server:**
```bash
bun run dev
# atau: npm run dev
```

**Terminal 3 — Queue Worker (opsional):**
```bash
php artisan queue:listen
```

---

## 🌐 Akses Aplikasi

| Service         | URL                          |
| --------------- | ---------------------------- |
| Web App         | http://127.0.0.1:8000        |
| API Endpoint    | http://127.0.0.1:8000/api    |

### Akses dari Device Lain (HP/Emulator)

Jalankan server dengan host `0.0.0.0`:

```bash
php artisan serve --host=0.0.0.0 --port=8000
```

Lalu akses menggunakan IP lokal komputer:
```
http://<IP_KOMPUTER>:8000
```

> 💡 Cek IP lokal dengan perintah `ipconfig` di terminal.

---

## 🧪 Testing

```bash
php artisan test
```

---

## 📁 Struktur Project

```
structify-be/
├── app/
│   ├── Http/Controllers/   # Controller API & Web
│   └── Models/              # Eloquent Models
├── database/
│   ├── migrations/          # File migrasi database
│   ├── seeders/             # Seeder data awal
│   └── factories/           # Factory untuk testing
├── resources/
│   ├── js/                  # React (Inertia) frontend
│   └── css/                 # Stylesheet
├── routes/
│   ├── web.php              # Route halaman web
│   └── api.php              # Route API
├── .env.example             # Template environment
├── composer.json            # PHP dependencies
└── package.json             # Node dependencies
```

---

## ❓ Troubleshooting

### "could not find driver" error
Extension `pdo_pgsql` belum aktif. Buka `php.ini` dan aktifkan:
```ini
extension=pdo_pgsql
```

### "SQLSTATE Connection refused"
- Pastikan PostgreSQL service berjalan
- Cek `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD` di `.env`

### Vite manifest not found
Pastikan Vite dev server juga berjalan:
```bash
bun run dev
```

### Port 8000 already in use
Gunakan port lain:
```bash
php artisan serve --port=8080
```
