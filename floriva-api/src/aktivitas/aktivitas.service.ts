import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface CatatAktivitasOptions {
  userId: string;
  aksi: string;
  detail?: string;
  ip?: string;
}

@Injectable()
export class AktivitasService {
  constructor(private prisma: PrismaService) {}

  /**
   * Catat satu aksi penting ke tabel LogAktivitas.
   * Gagal secara diam-diam (tidak melempar error) agar tidak
   * mengganggu operasi utama.
   */
  async catat(opts: CatatAktivitasOptions): Promise<void> {
    try {
      await this.prisma.logAktivitas.create({
        data: {
          userId: opts.userId,
          aksi: opts.aksi,
          detail: opts.detail,
          ip: opts.ip,
        },
      });
    } catch {
      // Logging failure should not break main business logic
    }
  }

  /**
   * Ambil riwayat aktivitas untuk halaman admin.
   * Mendukung filter berdasarkan kategori aksi.
   */
  async findAll(query: { aksi?: string; limit?: number; offset?: number }) {
    const limit = query.limit ?? 50;
    const offset = query.offset ?? 0;

    const where: any = {};
    if (query.aksi) {
      where.aksi = { contains: query.aksi };
    }

    const [data, total] = await Promise.all([
      this.prisma.logAktivitas.findMany({
        where,
        include: {
          user: { select: { id: true, nama: true, role: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      this.prisma.logAktivitas.count({ where }),
    ]);

    return { data, total, limit, offset };
  }
}
