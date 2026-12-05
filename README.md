# 🌸 Floriva — Panduan Setup & Pengembangan

> Toko Bunga Online dengan sistem manajemen pesanan, staf, dan admin.

---

## 🗂️ Struktur Project

```
Floriva/
├── floriva/          ← Frontend Next.js (port 3000)
└── floriva-api/      ← Backend NestJS (port 3001)
```

---

## ⚙️ Prerequisites

- **Node.js** v18+ (direkomendasikan v20 LTS)
- **MySQL** v8+ (XAMPP, Laragon, atau MySQL standalone)
- **npm** v9+

---

## 🚀 Setup Backend (floriva-api)

### 1. Masuk ke folder backend
```bash
cd floriva-api
```

### 2. Copy file environment
```bash
copy .env.example .env
```

### 3. Edit `.env` — sesuaikan koneksi MySQL
```env
DATABASE_URL="mysql://root:PASSWORD@localhost:3306/floriva_db"
JWT_SECRET="ganti-dengan-string-acak-yang-panjang"
```

### 4. Buat database di MySQL
```sql
CREATE DATABASE floriva_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 5. Jalankan migrasi database
```bash
npm run db:push
```
> Ini membuat semua tabel sesuai `prisma/schema.prisma`

### 6. Isi data awal (seed)
```bash
npm run db:seed
```
> Membuat akun admin, staf, kategori, dan produk contoh

### 7. Jalankan server development
```bash
npm run start:dev
```
> API berjalan di http://localhost:3001/api

---

## 🎨 Setup Frontend (floriva)

### 1. Masuk ke folder frontend
```bash
cd floriva
```

### 2. Pastikan `.env.local` ada
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

### 3. Jalankan server development
```bash
npm run dev
```
> Website berjalan di http://localhost:3000

---

## 🔐 Akun Default (setelah seed)

| Role  | Email              | Password  |
|-------|--------------------|-----------|
| Admin | admin@floriva.id   | admin123  |
| Staf  | rina@floriva.id    | staf123   |
| Staf  | budi@floriva.id    | staf123   |

> ⚠️ **Ganti password di production!**

---

## 📋 Endpoint API

### Public (tanpa auth)
| Method | URL                    | Keterangan            |
|--------|------------------------|-----------------------|
| GET    | `/api/produk`          | Semua produk aktif    |
| GET    | `/api/produk/:slug`    | Detail produk         |
| GET    | `/api/kategori`        | Semua kategori aktif  |

### Auth
| Method | URL                    | Keterangan            |
|--------|------------------------|-----------------------|
| POST   | `/api/auth/login`      | Login (dapat token)   |
| GET    | `/api/auth/profile`    | Profil user (🔒)      |

### Admin (🔒 Bearer Token + Role ADMIN)
| Method | URL                           | Keterangan              |
|--------|-------------------------------|-------------------------|
| GET    | `/api/admin/pesanan`          | Semua pesanan           |
| PUT    | `/api/admin/pesanan/:id/status` | Update status pesanan |
| GET    | `/api/admin/pembayaran`       | Semua pembayaran        |
| PUT    | `/api/admin/pembayaran/:id`   | Update pembayaran       |
| GET    | `/api/admin/produk`           | Semua produk (admin)    |
| POST   | `/api/admin/produk`           | Tambah produk           |
| GET    | `/api/admin/staf`             | Semua staf              |
| POST   | `/api/admin/staf`             | Tambah staf             |
| GET    | `/api/admin/laporan/dashboard`| Statistik dashboard     |
| GET    | `/api/admin/laporan/bulanan`  | Laporan bulanan         |

### Staf (🔒 Bearer Token)
| Method | URL                           | Keterangan                |
|--------|-------------------------------|---------------------------|
| GET    | `/api/staf/pesanan`           | Pesanan ditugaskan ke saya |
| PUT    | `/api/staf/pesanan/:id/status`| Update status pesanan     |
| POST   | `/api/staf/pesanan/:id/kendala` | Laporkan kendala        |
| POST   | `/api/staf/foto`              | Upload foto rangkaian     |
| GET    | `/api/staf/foto/saya`         | Foto yang saya upload     |

---

## 🗄️ Struktur Database

```
users          ← Admin & Staf
kategoris      ← Kategori produk
produks        ← Katalog produk
pesanans       ← Data pesanan
item_pesanans  ← Item dalam pesanan
pembayarans    ← Status & data pembayaran
pengiriman     ← Status pengiriman
foto_rangkaians ← Foto hasil karya staf
kendalas       ← Laporan kendala dari staf
stok_logs      ← Riwayat perubahan stok
log_aktivitas  ← Log aktivitas pengguna
```

---

## 🔧 Commands Berguna

```bash
# Backend
npm run start:dev      # Dev server dengan hot-reload
npm run db:studio      # Prisma Studio (GUI database)
npm run db:push        # Sinkronisasi schema → database
npm run db:seed        # Isi data awal
npm run build          # Build production

# Frontend
npm run dev            # Dev server
npm run build          # Build production
npm run lint           # Cek linting
```

---

## 🚀 Deploy (Rekomendasi)

| Komponen | Platform       | Notes                          |
|----------|----------------|--------------------------------|
| Frontend | **Vercel**     | Auto-deploy dari GitHub        |
| Backend  | **Railway**    | NestJS + Node.js environment   |
| Database | **PlanetScale** / Railway MySQL | Managed MySQL  |

---

## 📞 Integrasi WhatsApp

Floriva menggunakan WhatsApp untuk komunikasi pesanan. Format link:

```
https://wa.me/628XXXXXXXXXX?text=Halo%20Floriva...
```

Nomor WhatsApp dikonfigurasi di komponen `WhatsAppButton` di frontend.

