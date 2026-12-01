# Pengeluaran Anak Kos

Aplikasi web pencatatan pengeluaran harian anak kos dengan alur React -> Express -> Prisma -> Neon PostgreSQL dan styling Tailwind CSS.

## Cara Menjalankan Proyek

### 1. Backend
- Masuk ke folder backend: cd backend
- Install dependensi: npm install
- Generate Prisma Client: npx prisma generate
- Sinkronkan skema ke Neon: npx prisma db push
- Jalankan server: node server.js (http://localhost:3000)

### 2. Frontend
- Masuk ke folder frontend: cd frontend
- Install dependensi: npm install
- Jalankan aplikasi: npm run dev (http://localhost:5173)

## Tangkapan Layar
![Halaman Utama](./screenshots/01-halaman-utama.png)
![Hasil Perubahan Data](./screenshots/02-hasil-perubahan.png)
