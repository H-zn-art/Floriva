import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FotoService {
  constructor(private prisma: PrismaService) {}

  async uploadFoto(stafId: string, pesananId: string, url: string, keterangan?: string) {
    return this.prisma.fotoRangkaian.create({
      data: { stafId, pesananId, url, keterangan },
      include: { staf: { select: { nama: true } }, pesanan: { select: { nomorPesanan: true } } },
    });
  }

  async getFotoByPesanan(pesananId: string) {
    return this.prisma.fotoRangkaian.findMany({
      where: { pesananId },
      include: { staf: { select: { id: true, nama: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getFotoByStaf(stafId: string) {
    return this.prisma.fotoRangkaian.findMany({
      where: { stafId },
      include: { pesanan: { select: { nomorPesanan: true, namaPelanggan: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async deleteFoto(id: string) {
    return this.prisma.fotoRangkaian.delete({ where: { id } });
  }
}

