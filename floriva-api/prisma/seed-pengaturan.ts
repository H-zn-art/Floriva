/**
 * Seed data awal untuk PengaturanToko
 * Jalankan: npx ts-node prisma/seed-pengaturan.ts
 * (pastikan MySQL aktif dan prisma db push sudah dijalankan)
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const PENGATURAN_DEFAULTS = [
  { kunci: 'nama_toko', nilai: 'Floriva', deskripsi: 'Nama toko yang tampil di halaman publik' },
  { kunci: 'tagline', nilai: 'Flowers for Every Feeling', deskripsi: 'Tagline brand Floriva' },
  { kunci: 'nomor_whatsapp', nilai: '6281234567890', deskripsi: 'Nomor WhatsApp toko (format: 628xxx tanpa +)' },
  { kunci: 'alamat', nilai: 'Jl. Bunga Raya No. 1, Jakarta', deskripsi: 'Alamat lengkap toko' },
  { kunci: 'email', nilai: 'hello@floriva.id', deskripsi: 'Email toko' },
  { kunci: 'jam_operasional', nilai: 'Senin-Minggu, 08.00–20.00 WIB', deskripsi: 'Jam operasional toko' },
  { kunci: 'pengiriman_min_jam', nilai: '3', deskripsi: 'Minimal waktu persiapan pengiriman (jam)' },
  { kunci: 'pengiriman_ongkir_min', nilai: '10000', deskripsi: 'Ongkos kirim minimum (Rupiah)' },
  { kunci: 'rekening_bank', nilai: 'BCA - 1234567890 a.n. Floriva', deskripsi: 'Informasi rekening bank untuk pembayaran' },
  { kunci: 'instagram', nilai: '@floriva.id', deskripsi: 'Handle Instagram toko' },
  { kunci: 'tiktok', nilai: '@floriva.id', deskripsi: 'Handle TikTok toko' },
];

async function main() {
  console.log('🌸 Seeding PengaturanToko...');

  for (const pengaturan of PENGATURAN_DEFAULTS) {
    await prisma.pengaturanToko.upsert({
      where: { kunci: pengaturan.kunci },
      update: {},  // Tidak overwrite jika sudah ada
      create: pengaturan,
    });
    console.log(`  ✓ ${pengaturan.kunci}`);
  }

  console.log('✅ Seeding PengaturanToko selesai!');
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
