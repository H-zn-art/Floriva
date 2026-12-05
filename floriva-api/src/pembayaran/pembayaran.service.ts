import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StatusPembayaran, StatusPesanan } from '@prisma/client';
import { AktivitasService } from '../aktivitas/aktivitas.service';

export class UpdatePembayaranDto {
  status?: StatusPembayaran;
  jumlahDibayar?: number;
  metodePembayaran?: string;
  buktiBayar?: string;
  catatan?: string;
}

@Injectable()
export class PembayaranService {
  constructor(
    private prisma: PrismaService,
    private aktivitasService: AktivitasService,
  ) {}

  async findAll(query: { status?: StatusPembayaran }) {
    const where: any = {};
    if (query.status) where.status = query.status;

    return this.prisma.pembayaran.findMany({
      where,
      include: {
        pesanan: {
          include: {
            itemPesanan: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const pembayaran = await this.prisma.pembayaran.findUnique({
      where: { id },
      include: { pesanan: { include: { itemPesanan: true } } },
    });
    if (!pembayaran) throw new NotFoundException('Data pembayaran tidak ditemukan');
    return pembayaran;
  }

  async findByPesanan(pesananId: string) {
    const pembayaran = await this.prisma.pembayaran.findUnique({
      where: { pesananId },
      include: { pesanan: { include: { itemPesanan: true } } },
    });
    if (!pembayaran) throw new NotFoundException('Data pembayaran tidak ditemukan');
    return pembayaran;
  }

  async update(id: string, dto: UpdatePembayaranDto, userId?: string) {
    const pembayaran = await this.findOne(id);
    const data: any = { ...dto };

    if (dto.status === StatusPembayaran.LUNAS || dto.status === StatusPembayaran.DP) {
      data.tanggalBayar = new Date();
      // Sinkronkan otomatis ke pesanan
      await this.prisma.pesanan.update({
        where: { id: pembayaran.pesananId },
        data: { statusPesanan: StatusPesanan.DIKONFIRMASI },
      });
    }

    const updated = await this.prisma.pembayaran.update({ where: { id }, data });

    // Catat ke log aktivitas
    if (userId && dto.status) {
      const statusLabel: Record<string, string> = {
        BELUM_BAYAR: 'Belum Bayar',
        DP: 'DP (Uang Muka)',
        LUNAS: 'Lunas / Terverifikasi',
      };
      const nomorPesanan = pembayaran.pesanan?.nomorPesanan ?? pembayaran.pesananId;
      const namaPelanggan = (pembayaran.pesanan as any)?.namaPelanggan ?? '';

      await this.aktivitasService.catat({
        userId,
        aksi: dto.status === StatusPembayaran.LUNAS ? 'PEMBAYARAN_DIVERIFIKASI' : 'STATUS_PEMBAYARAN_DIUBAH',
        detail: `Pembayaran pesanan ${nomorPesanan}${namaPelanggan ? ` (${namaPelanggan})` : ''} → ${statusLabel[dto.status] ?? dto.status}${dto.metodePembayaran ? ` via ${dto.metodePembayaran}` : ''}${dto.catatan ? ` — ${dto.catatan}` : ''}`,
      });
    }

    return updated;
  }

  async getRingkasan() {
    const [belumBayar, dp, lunas, totalPendapatan] = await Promise.all([
      this.prisma.pembayaran.count({ where: { status: 'BELUM_BAYAR' } }),
      this.prisma.pembayaran.count({ where: { status: 'DP' } }),
      this.prisma.pembayaran.count({ where: { status: 'LUNAS' } }),
      this.prisma.pembayaran.aggregate({
        where: { status: 'LUNAS' },
        _sum: { jumlahDibayar: true },
      }),
    ]);

    return {
      belumBayar,
      dp,
      lunas,
      totalPendapatan: totalPendapatan._sum.jumlahDibayar || 0,
    };
  }
}
