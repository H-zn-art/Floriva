import { Injectable } from '@nestjs/common';
import { StatusPesanan } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export type NotifikasiPriority = 'high' | 'medium' | 'info';

export interface NotifikasiItem {
  id: string;
  category:
    | 'pengiriman'
    | 'pesanan'
    | 'pembayaran'
    | 'penugasan'
    | 'kendala'
    | 'stok'
    | 'produksi'
    | 'status'
    | 'aktivitas';
  priority: NotifikasiPriority;
  title: string;
  message: string;
  href: string;
  actionLabel: string;
  createdAt: string;
}

const PRIORITY_WEIGHT: Record<NotifikasiPriority, number> = {
  high: 0,
  medium: 1,
  info: 2,
};

@Injectable()
export class NotifikasiService {
  constructor(private prisma: PrismaService) {}

  private sortNotifications(items: NotifikasiItem[]): NotifikasiItem[] {
    return items.sort((a, b) => {
      const pDiff = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
      if (pDiff !== 0) return pDiff;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }

  private buildSummary(items: NotifikasiItem[]) {
    return {
      total: items.length,
      highPriority: items.filter((i) => i.priority === 'high').length,
      mediumPriority: items.filter((i) => i.priority === 'medium').length,
    };
  }

  /**
   * Mengagregasi notifikasi operasional Admin langsung dari status pesanan,
   * pembayaran, kendala staf, dan stok menipis.
   */
  async getAdminNotifikasi() {
    const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const [
      actionableOrders,
      openKendalas,
      lowStockProducts,
      recentStaffProgress,
    ] = await Promise.all([
      this.prisma.pesanan.findMany({
        where: {
          statusPesanan: {
            in: [
              StatusPesanan.SIAP_DIKIRIM,
              StatusPesanan.MENUNGGU_KONFIRMASI,
              StatusPesanan.MENUNGGU_PEMBAYARAN,
              StatusPesanan.DIKONFIRMASI,
            ],
          },
        },
        include: {
          staf: { select: { id: true, nama: true } },
          pembayaran: { select: { status: true } },
        },
        orderBy: { updatedAt: 'desc' },
        take: 30,
      }),
      this.prisma.kendala.findMany({
        where: { statusSelesai: false },
        include: {
          pesanan: {
            select: {
              id: true,
              nomorPesanan: true,
              namaPelanggan: true,
              staf: { select: { nama: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 15,
      }),
      this.prisma.produk.findMany({
        where: { aktif: true, stok: { lte: 5 } },
        select: { id: true, nama: true, stok: true, updatedAt: true },
        orderBy: { stok: 'asc' },
        take: 15,
      }),
      this.prisma.riwayatStatusPesanan.findMany({
        where: {
          createdAt: { gte: since24h },
          statusBaru: StatusPesanan.SEDANG_DIPROSES,
        },
        include: {
          pesanan: {
            select: {
              id: true,
              nomorPesanan: true,
              namaPelanggan: true,
              staf: { select: { nama: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ]);

    const items: NotifikasiItem[] = [];

    for (const o of actionableOrders) {
      const timeStr = (o.updatedAt || o.createdAt).toISOString();

      if (o.statusPesanan === StatusPesanan.SIAP_DIKIRIM) {
        items.push({
          id: `admin:siap-kirim:${o.id}`,
          category: 'pengiriman',
          priority: 'high',
          title: 'Siap Dikirim oleh Admin',
          message: `#${o.nomorPesanan} (${o.namaPelanggan}) selesai dirangkai${
            o.staf?.nama ? ` oleh ${o.staf.nama}` : ''
          }. Segera siapkan pengiriman.`,
          href: `/admin/pesanan/${o.id}`,
          actionLabel: 'Siapkan Pengiriman',
          createdAt: timeStr,
        });
      } else if (o.statusPesanan === StatusPesanan.MENUNGGU_KONFIRMASI) {
        items.push({
          id: `admin:baru:${o.id}`,
          category: 'pesanan',
          priority: 'high',
          title: 'Pesanan Baru Perlu Konfirmasi',
          message: `#${o.nomorPesanan} dari ${o.namaPelanggan} menunggu konfirmasi Admin.`,
          href: `/admin/pesanan/${o.id}`,
          actionLabel: 'Lihat Pesanan',
          createdAt: timeStr,
        });
      } else if (o.statusPesanan === StatusPesanan.MENUNGGU_PEMBAYARAN) {
        items.push({
          id: `admin:bayar:${o.id}`,
          category: 'pembayaran',
          priority: 'medium',
          title: 'Menunggu Verifikasi Pembayaran',
          message: `#${o.nomorPesanan} (${o.namaPelanggan}) menunggu verifikasi pembayaran sebelum diproses.`,
          href: `/admin/pembayaran`,
          actionLabel: 'Verifikasi Bayar',
          createdAt: timeStr,
        });
      } else if (
        o.statusPesanan === StatusPesanan.DIKONFIRMASI &&
        !o.assignedStafId
      ) {
        items.push({
          id: `admin:assign:${o.id}`,
          category: 'penugasan',
          priority: 'high',
          title: 'Pesanan Belum Ditugaskan ke Staf',
          message: `#${o.nomorPesanan} (${o.namaPelanggan}) sudah terverifikasi — tugaskan ke Staf Florist.`,
          href: `/admin/pesanan/${o.id}`,
          actionLabel: 'Tugaskan Florist',
          createdAt: timeStr,
        });
      }
    }

    for (const k of openKendalas) {
      items.push({
        id: `admin:kendala:${k.id}`,
        category: 'kendala',
        priority: 'high',
        title: 'Laporan Kendala Staf',
        message: `#${k.pesanan?.nomorPesanan || '-'}${
          k.pesanan?.staf?.nama ? ` (${k.pesanan.staf.nama})` : ''
        }: ${k.deskripsi}`,
        href: `/admin/laporan?tab=kendala`,
        actionLabel: 'Tangani Kendala',
        createdAt: k.createdAt.toISOString(),
      });
    }

    for (const p of lowStockProducts) {
      items.push({
        id: `admin:stok:${p.id}:${p.stok}`,
        category: 'stok',
        priority: p.stok === 0 ? 'high' : 'medium',
        title: p.stok === 0 ? 'Stok Produk Habis' : 'Stok Produk Menipis',
        message: `${p.nama} tersisa ${p.stok} unit di inventaris.`,
        href: `/admin/stok`,
        actionLabel: 'Kelola Stok',
        createdAt: p.updatedAt.toISOString(),
      });
    }

    for (const r of recentStaffProgress) {
      if (!r.pesanan) continue;
      items.push({
        id: `admin:progress:${r.id}`,
        category: 'aktivitas',
        priority: 'info',
        title: 'Staf Mulai Merangkai',
        message: `#${r.pesanan.nomorPesanan} (${r.pesanan.namaPelanggan})${
          r.pesanan.staf?.nama
            ? ` sedang dikerjakan oleh ${r.pesanan.staf.nama}`
            : ' mulai dirangkai'
        }.`,
        href: `/admin/pesanan/${r.pesanan.id}`,
        actionLabel: 'Pantau Progres',
        createdAt: r.createdAt.toISOString(),
      });
    }

    const sorted = this.sortNotifications(items);
    return {
      items: sorted,
      summary: this.buildSummary(sorted),
    };
  }

  /**
   * Mengagregasi notifikasi khusus tugas dan kendala Staf Florist yang login.
   */
  async getStafNotifikasi(userId: string) {
    const since48h = new Date(Date.now() - 48 * 60 * 60 * 1000);

    const [assignedOrders, staffKendalas] = await Promise.all([
      this.prisma.pesanan.findMany({
        where: {
          assignedStafId: userId,
          statusPesanan: {
            notIn: [StatusPesanan.SELESAI, StatusPesanan.DIBATALKAN],
          },
        },
        include: {
          fotoRangkaian: { select: { id: true } },
        },
        orderBy: { updatedAt: 'desc' },
        take: 30,
      }),
      this.prisma.kendala.findMany({
        where: {
          pesanan: { assignedStafId: userId },
          OR: [{ statusSelesai: false }, { updatedAt: { gte: since48h } }],
        },
        include: {
          pesanan: {
            select: { id: true, nomorPesanan: true, namaPelanggan: true },
          },
        },
        orderBy: { updatedAt: 'desc' },
        take: 15,
      }),
    ]);

    const items: NotifikasiItem[] = [];

    for (const o of assignedOrders) {
      const timeStr = (o.updatedAt || o.createdAt).toISOString();

      if (o.statusPesanan === StatusPesanan.DIKONFIRMASI) {
        items.push({
          id: `staf:tugas:${o.id}`,
          category: 'pesanan',
          priority: 'high',
          title: 'Tugas Rangkaian Baru',
          message: `#${o.nomorPesanan} (${o.namaPelanggan}) sudah terverifikasi Admin. Mulai merangkai sekarang.`,
          href: `/staf/pesanan/${o.id}`,
          actionLabel: 'Mulai Merangkai',
          createdAt: timeStr,
        });
      } else if (o.statusPesanan === StatusPesanan.SEDANG_DIPROSES) {
        const hasPhoto = o.fotoRangkaian.length > 0;
        items.push({
          id: `staf:proses:${o.id}:${hasPhoto ? 'foto' : 'nofoto'}`,
          category: 'produksi',
          priority: 'medium',
          title: hasPhoto ? 'Konfirmasi Siap Kirim' : 'Unggah Foto Bukti QC',
          message: hasPhoto
            ? `#${o.nomorPesanan} sudah memiliki foto hasil. Tandai Siap Kirim jika rangkaian selesai.`
            : `#${o.nomorPesanan} (${o.namaPelanggan}) sedang dirangkai — unggah foto bukti QC saat selesai.`,
          href: `/staf/pesanan/${o.id}`,
          actionLabel: hasPhoto ? 'Detail Pesanan' : 'Upload Foto QC',
          createdAt: timeStr,
        });
      } else if (
        o.statusPesanan === StatusPesanan.SIAP_DIKIRIM ||
        o.statusPesanan === StatusPesanan.DALAM_PENGIRIMAN
      ) {
        if (o.updatedAt >= since48h) {
          items.push({
            id: `staf:handover:${o.id}:${o.statusPesanan}`,
            category: 'status',
            priority: 'info',
            title:
              o.statusPesanan === StatusPesanan.SIAP_DIKIRIM
                ? 'Menunggu Pengiriman Admin'
                : 'Sedang Dikirim oleh Admin',
            message: `#${o.nomorPesanan} (${o.namaPelanggan}) sudah diteruskan ke Admin untuk pengiriman.`,
            href: `/staf/pesanan/${o.id}`,
            actionLabel: 'Lihat Status',
            createdAt: timeStr,
          });
        }
      } else if (
        o.statusPesanan === StatusPesanan.MENUNGGU_KONFIRMASI ||
        o.statusPesanan === StatusPesanan.MENUNGGU_PEMBAYARAN
      ) {
        items.push({
          id: `staf:waiting:${o.id}`,
          category: 'status',
          priority: 'info',
          title: 'Menunggu Verifikasi Admin',
          message: `#${o.nomorPesanan} (${o.namaPelanggan}) ditugaskan ke Anda, menunggu verifikasi pembayaran oleh Admin.`,
          href: `/staf/pesanan/${o.id}`,
          actionLabel: 'Lihat Detail',
          createdAt: timeStr,
        });
      }
    }

    for (const k of staffKendalas) {
      items.push({
        id: `staf:kendala:${k.id}:${k.statusSelesai ? 'done' : 'open'}`,
        category: 'kendala',
        priority: k.statusSelesai ? 'info' : 'medium',
        title: k.statusSelesai
          ? 'Kendala Diselesaikan Admin'
          : 'Kendala Masih Diproses',
        message: `#${k.pesanan?.nomorPesanan || '-'}: ${k.deskripsi}`,
        href: `/staf/kendala`,
        actionLabel: 'Buka Kendala',
        createdAt: k.updatedAt.toISOString(),
      });
    }

    const sorted = this.sortNotifications(items);
    return {
      items: sorted,
      summary: this.buildSummary(sorted),
    };
  }
}
