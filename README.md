# FB Poster
Next.js + Supabase, deploy di Vercel. Posting ke Page Facebook lewat Graph API resmi, terjadwal.
Grup: mode semi-otomatis (daftar tugas + salin caption + buka grup + tandai selesai).

## Setup
1. Supabase: buat project, jalankan `supabase/schema.sql` di SQL Editor.
2. Salin `.env.example` ke `.env.local`, isi semua nilai (`openssl rand -hex 32` untuk ENC_KEY).
3. `npm i && npm run dev`.
4. Push ke GitHub, import ke Vercel, isi env yang sama di Project Settings.
5. GitHub repo > Settings > Secrets: `APP_URL` (https://app-lu.vercel.app) dan `CRON_SECRET` (sama dengan di Vercel). Workflow `cron.yml` memanggil `/api/cron` tiap 5 menit.

## Token Page
Buat app di developers.facebook.com, izin `pages_manage_posts` + `pages_read_engagement`, ambil Page access token (long-lived). Untuk Page milik sendiri cukup mode Development dengan akun yang jadi admin/tester app. Untuk Page milik orang lain perlu App Review.
