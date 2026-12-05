import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌸 Seeding database Floriva...');

  // ── Buat Admin ─────────────────────────────────────────────────────────────
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@floriva.id' },
    update: {},
    create: {
      nama: 'Admin Floriva',
      email: 'admin@floriva.id',
      password: adminPassword,
      role: Role.ADMIN,
    },
  });
  console.log(`✅ Admin: ${admin.email}`);

  // ── Buat Staf ──────────────────────────────────────────────────────────────
  const stafPassword = await bcrypt.hash('staf123', 12);
  const staf1 = await prisma.user.upsert({
    where: { email: 'rina@floriva.id' },
    update: {},
    create: {
      nama: 'Rina Kusuma',
      email: 'rina@floriva.id',
      password: stafPassword,
      role: Role.STAF,
      telepon: '08123456789',
    },
  });
  const staf2 = await prisma.user.upsert({
    where: { email: 'budi@floriva.id' },
    update: {},
    create: {
      nama: 'Budi Santoso',
      email: 'budi@floriva.id',
      password: stafPassword,
      role: Role.STAF,
      telepon: '08234567890',
    },
  });
  console.log(`✅ Staf: ${staf1.nama}, ${staf2.nama}`);

  // ── Buat Kategori ─────────────────────────────────────────────────────────
  const kategoris = await Promise.all([
    prisma.kategori.upsert({
      where: { slug: 'bunga-segar' },
      update: {},
      create: { nama: 'Bunga Segar', slug: 'bunga-segar', urutan: 1 },
    }),
    prisma.kategori.upsert({
      where: { slug: 'rangkaian-buket' },
      update: {},
      create: { nama: 'Rangkaian & Buket', slug: 'rangkaian-buket', urutan: 2 },
    }),
    prisma.kategori.upsert({
      where: { slug: 'dekorasi-event' },
      update: {},
      create: { nama: 'Dekorasi Event', slug: 'dekorasi-event', urutan: 3 },
    }),
    prisma.kategori.upsert({
      where: { slug: 'tanaman-hias' },
      update: {},
      create: { nama: 'Tanaman Hias', slug: 'tanaman-hias', urutan: 4 },
    }),
  ]);
  console.log(`✅ ${kategoris.length} Kategori dibuat`);

  // ── Buat Produk ────────────────────────────────────────────────────────────
  const produkData = [
    {
      nama: 'Buket Mawar Premium',
      slug: 'buket-mawar-premium',
      deskripsi: 'Buket mawar segar pilihan, cocok untuk ungkapan cinta dan apresiasi.',
      harga: 350000,
      hargaCoret: 450000,
      stok: 15,
      kategoriId: kategoris[1].id,
      featured: true,
    },
    {
      nama: 'Hand Bouquet Mix Pastel',
      slug: 'hand-bouquet-mix-pastel',
      deskripsi: 'Rangkaian bunga campur warna pastel yang elegan untuk berbagai momen.',
      harga: 275000,
      stok: 20,
      kategoriId: kategoris[1].id,
      featured: true,
    },
    {
      nama: 'Bunga Tulip Import',
      slug: 'bunga-tulip-import',
      deskripsi: 'Tulip segar impor langsung dari Belanda, tersedia berbagai warna.',
      harga: 180000,
      stok: 30,
      kategoriId: kategoris[0].id,
    },
    {
      nama: 'Standing Flower Duka Cita',
      slug: 'standing-flower-duka-cita',
      deskripsi: 'Rangkaian bunga papan untuk momen duka cita yang penuh penghormatan.',
      harga: 650000,
      stok: 8,
      kategoriId: kategoris[2].id,
    },
    {
      nama: 'Monstera Deliciosa',
      slug: 'monstera-deliciosa',
      deskripsi: 'Tanaman hias monstera yang populer, cocok untuk dekorasi rumah dan kantor.',
      harga: 125000,
      stok: 25,
      kategoriId: kategoris[3].id,
    },
  ];

  for (const p of produkData) {
    await prisma.produk.upsert({
      where: { slug: p.slug },
      update: {},
      create: p,
    });
  }
  console.log(`✅ ${produkData.length} Produk dibuat`);

  console.log('\n🎉 Seeding selesai!');
  console.log('─'.repeat(40));
  console.log('Login Admin  : admin@floriva.id / admin123');
  console.log('Login Staf   : rina@floriva.id  / staf123');
  console.log('─'.repeat(40));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

