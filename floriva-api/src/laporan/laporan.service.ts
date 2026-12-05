import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StatusPesanan } from '@prisma/client';

@Injectable()
export class LaporanService {
  constructor(private prisma: PrismaService) {}

  async getDashboardSummary() {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalPesanan,
      pesananBulanIni,
      totalPendapatanBayar,
      totalPendapatanPesanan,
      pendapatanBulanIniBayar,
      pendapatanBulanIniPesanan,
      totalProduk,
      stokRendah,
      totalStaf,
      stafAktif,
      menungguKonfirmasi,
      menungguPembayaran,
      pembayaranLunas,
      pembayaranDP,
      pesananDibatalkan,
      distinctCustomers,
    ] = await Promise.all([
      this.prisma.pesanan.count(),
      this.prisma.pesanan.count({ where: { createdAt: { gte: startOfMonth } } }),
      this.prisma.pembayaran.aggregate({
        where: { status: 'LUNAS' },
        _sum: { jumlahDibayar: true, jumlahTotal: true },
      }),
      this.prisma.pesanan.aggregate({
        where: {
          statusPesanan: {
            in: [
              StatusPesanan.DIKONFIRMASI,
              StatusPesanan.SEDANG_DIPROSES,
              StatusPesanan.SIAP_DIKIRIM,
              StatusPesanan.DALAM_PENGIRIMAN,
              StatusPesanan.SELESAI,
            ],
          },
        },
        _sum: { totalHarga: true },
      }),
      this.prisma.pembayaran.aggregate({
        where: {
          status: 'LUNAS',
          OR: [
            { tanggalBayar: { gte: startOfMonth } },
            { createdAt: { gte: startOfMonth } },
          ],
        },
        _sum: { jumlahDibayar: true, jumlahTotal: true },
      }),
      this.prisma.pesanan.aggregate({
        where: {
          createdAt: { gte: startOfMonth },
          statusPesanan: {
            in: [
              StatusPesanan.DIKONFIRMASI,
              StatusPesanan.SEDANG_DIPROSES,
              StatusPesanan.SIAP_DIKIRIM,
              StatusPesanan.DALAM_PENGIRIMAN,
              StatusPesanan.SELESAI,
            ],
          },
        },
        _sum: { totalHarga: true },
      }),
      this.prisma.produk.count({ where: { aktif: true } }),
      this.prisma.produk.count({ where: { aktif: true, stok: { lte: 5 } } }),
      this.prisma.user.count({ where: { role: 'STAF' } }),
      this.prisma.user.count({ where: { role: 'STAF', aktif: true } }),
      this.prisma.pesanan.count({ where: { statusPesanan: 'MENUNGGU_KONFIRMASI' } }),
      this.prisma.pembayaran.count({ where: { status: 'BELUM_BAYAR' } }),
      this.prisma.pembayaran.count({ where: { status: 'LUNAS' } }),
      this.prisma.pembayaran.count({ where: { status: 'DP' } }),
      this.prisma.pesanan.count({ where: { statusPesanan: 'DIBATALKAN' } }),
      this.prisma.pesanan.findMany({ select: { telepon: true }, distinct: ['telepon'] }),
    ]);

    const totalRev =
      totalPendapatanBayar._sum.jumlahDibayar ||
      totalPendapatanBayar._sum.jumlahTotal ||
      totalPendapatanPesanan._sum.totalHarga ||
      0;

    const bulanIniRev =
      pendapatanBulanIniBayar._sum.jumlahDibayar ||
      pendapatanBulanIniBayar._sum.jumlahTotal ||
      pendapatanBulanIniPesanan._sum.totalHarga ||
      0;

    return {
      pesanan: {
        total: totalPesanan,
        bulanIni: pesananBulanIni,
        menungguKonfirmasi,
        dibatalkan: pesananDibatalkan,
      },
      pendapatan: {
        total: totalRev,
        bulanIni: bulanIniRev,
      },
      produk: {
        total: totalProduk,
        stokRendah,
      },
      staf: {
        total: totalStaf,
        aktif: stafAktif,
      },
      pembayaran: {
        lunas: pembayaranLunas,
        dp: pembayaranDP,
        belumBayar: menungguPembayaran,
      },
      pelanggan: {
        total: distinctCustomers.length,
      },
    };
  }

  async getLaporanBulanan(tahun: number) {
    const data = [];
    for (let bulan = 0; bulan < 12; bulan++) {
      const start = new Date(tahun, bulan, 1);
      const end = new Date(tahun, bulan + 1, 0, 23, 59, 59);

      const [pesananCount, bayarSum, pesananSum] = await Promise.all([
        this.prisma.pesanan.count({ where: { createdAt: { gte: start, lte: end } } }),
        this.prisma.pembayaran.aggregate({
          where: {
            status: 'LUNAS',
            OR: [
              { tanggalBayar: { gte: start, lte: end } },
              { createdAt: { gte: start, lte: end } },
            ],
          },
          _sum: { jumlahDibayar: true, jumlahTotal: true },
        }),
        this.prisma.pesanan.aggregate({
          where: {
            createdAt: { gte: start, lte: end },
            statusPesanan: {
              in: [
                StatusPesanan.DIKONFIRMASI,
                StatusPesanan.SEDANG_DIPROSES,
                StatusPesanan.SIAP_DIKIRIM,
                StatusPesanan.DALAM_PENGIRIMAN,
                StatusPesanan.SELESAI,
              ],
            },
          },
          _sum: { totalHarga: true },
        }),
      ]);

      const revFromBayar =
        (bayarSum._sum.jumlahDibayar || 0) > 0
          ? bayarSum._sum.jumlahDibayar!
          : (bayarSum._sum.jumlahTotal || 0);

      const pendapatan = revFromBayar > 0 ? revFromBayar : (pesananSum._sum.totalHarga || 0);

      data.push({
        bulan: bulan + 1,
        namaBulan: new Date(tahun, bulan).toLocaleString('id-ID', { month: 'short' }),
        pesanan: pesananCount,
        pendapatan,
      });
    }
    return data;
  }

  async getProdukTerlaris(limit = 10) {
    const result = await this.prisma.itemPesanan.groupBy({
      by: ['produkId', 'namaProduk'],
      _sum: { jumlah: true, subtotal: true },
      orderBy: { _sum: { jumlah: 'desc' } },
      take: limit,
    });

    return result.map((r) => ({
      produkId: r.produkId,
      namaProduk: r.namaProduk,
      totalTerjual: r._sum.jumlah,
      totalPendapatan: r._sum.subtotal,
    }));
  }
}

