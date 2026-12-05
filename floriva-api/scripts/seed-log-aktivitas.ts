/**
 * Script: seed-log-aktivitas.ts
 * Jalankan sekali untuk mengisi tabel log_aktivitas dari data pesanan yang sudah ada.
 * 
 * Cara jalankan:
 *   cd floriva-api
 *   npx ts-node scripts/seed-log-aktivitas.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Mencari admin user pertama...');

  // Cari admin user untuk dijadikan "pelaku" log historis
  const admin = await prisma.user.findFirst({
    where: { role: 'ADMIN' },
    select: { id: true, nama: true },
  });

  if (!admin) {
    console.error('❌ Tidak ada user dengan role ADMIN di database!');
    process.exit(1);
  }

  console.log(`✅ Admin ditemukan: ${admin.nama} (${admin.id})`);

  // Cek apakah sudah ada log (jangan dobel)
  const existingCount = await prisma.logAktivitas.count();
  if (existingCount > 0) {
    console.log(`ℹ️  Sudah ada ${existingCount} log. Script ini hanya jalan jika tabel kosong.`);
    console.log('   Hapus semua log terlebih dahulu jika ingin re-seed.');
    process.exit(0);
  }

  // Ambil semua pesanan beserta pembayaran
  const pesananList = await prisma.pesanan.findMany({
    include: {
      pembayaran: true,
      kendala: true,
      staf: { select: { id: true, nama: true } },
    },
    orderBy: { createdAt: 'asc' },
  });

  console.log(`📋 Ditemukan ${pesananList.length} pesanan untuk di-seed...`);

  const logsToCreate: {
    userId: string;
    aksi: string;
    detail: string;
    createdAt: Date;
  }[] = [];

  for (const p of pesananList) {
    // Log: pesanan dibuat
    logsToCreate.push({
      userId: admin.id,
      aksi: 'PESANAN_DIBUAT',
      detail: `Pesanan baru ${p.nomorPesanan} untuk ${p.namaPelanggan} dicatat ke sistem`,
      createdAt: p.createdAt,
    });

    // Log: penugasan staf
    if (p.staf && p.assignedStafId) {
      logsToCreate.push({
        userId: admin.id,
        aksi: 'STAF_DITUGASKAN',
        detail: `Pesanan ${p.nomorPesanan} ditugaskan ke ${p.staf.nama}`,
        createdAt: new Date(p.createdAt.getTime() + 1000),
      });
    }

    // Log: status pesanan (kalau bukan MENUNGGU_KONFIRMASI)
    const statusLabel: Record<string, string> = {
      DIKONFIRMASI: 'Dikonfirmasi',
      SEDANG_DIRANGKAI: 'Sedang Dirangkai',
      SIAP_KIRIM: 'Siap Dikirim',
      DALAM_PENGIRIMAN: 'Dalam Pengiriman',
      SELESAI: 'Selesai',
      DIBATALKAN: 'Dibatalkan',
    };

    if (p.statusPesanan !== 'MENUNGGU_KONFIRMASI') {
      const label = statusLabel[p.statusPesanan] ?? p.statusPesanan;
      logsToCreate.push({
        userId: admin.id,
        aksi: p.statusPesanan === 'DIBATALKAN' ? 'PESANAN_DIBATALKAN' : 'STATUS_PESANAN_DIUBAH',
        detail: `Pesanan ${p.nomorPesanan} (${p.namaPelanggan}) → ${label}`,
        createdAt: p.updatedAt ?? new Date(p.createdAt.getTime() + 2000),
      });
    }

    // Log: pembayaran (one-to-one relation)
    const pb = p.pembayaran;
    if (pb) {
      if (pb.status === 'LUNAS') {
        logsToCreate.push({
          userId: admin.id,
          aksi: 'PEMBAYARAN_DIVERIFIKASI',
          detail: `Pembayaran pesanan ${p.nomorPesanan} (${p.namaPelanggan}) diverifikasi${pb.metodePembayaran ? ` via ${pb.metodePembayaran}` : ''}`,
          createdAt: pb.tanggalBayar ?? pb.updatedAt ?? new Date(p.createdAt.getTime() + 3000),
        });
      } else if (pb.status === 'DP') {
        logsToCreate.push({
          userId: admin.id,
          aksi: 'STATUS_PEMBAYARAN_DIUBAH',
          detail: `DP diterima untuk pesanan ${p.nomorPesanan}${pb.metodePembayaran ? ` via ${pb.metodePembayaran}` : ''}`,
          createdAt: pb.tanggalBayar ?? pb.updatedAt ?? new Date(p.createdAt.getTime() + 3000),
        });
      }
    }

    // Log: kendala
    for (const k of p.kendala ?? []) {
      logsToCreate.push({
        userId: p.assignedStafId ?? admin.id,
        aksi: 'KENDALA_DILAPORKAN',
        detail: `Kendala dilaporkan pada pesanan ${p.nomorPesanan}: ${k.deskripsi.slice(0, 100)}`,
        createdAt: k.createdAt,
      });
    }
  }

  if (logsToCreate.length === 0) {
    console.log('⚠️  Tidak ada data untuk di-seed.');
    return;
  }

  // Prisma tidak mendukung createMany dengan custom createdAt langsung di semua versi,
  // jadi kita loop satu per satu
  let created = 0;
  for (const log of logsToCreate) {
    await prisma.logAktivitas.create({
      data: {
        userId: log.userId,
        aksi: log.aksi,
        detail: log.detail,
        createdAt: log.createdAt,
      },
    });
    created++;
  }

  console.log(`✅ Selesai! ${created} log aktivitas berhasil dibuat.`);
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
