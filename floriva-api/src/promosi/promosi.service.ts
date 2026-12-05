import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePromosiDto, UpdatePromosiDto, ValidasiVoucherDto } from './dto/promosi.dto';

@Injectable()
export class PromosiService {
  constructor(private prisma: PrismaService) {}

  async findAll(aktifOnly = false) {
    const where = aktifOnly ? { aktif: true } : {};
    return this.prisma.promosi.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  /** Endpoint public: hanya promo yang aktif & dalam periode berlaku */
  async findAktifPublic() {
    const now = new Date();
    // Ambil semua promo aktif & dalam periode, lalu filter batas penggunaan di aplikasi
    const promos = await this.prisma.promosi.findMany({
      where: {
        aktif: true,
        tanggalMulai: { lte: now },
        tanggalSelesai: { gte: now },
      },
      select: {
        id: true,
        nama: true,
        kodeVoucher: true,
        tipe: true,
        nilai: true,
        maxDiskon: true,
        minPembelian: true,
        tanggalSelesai: true,
        deskripsi: true,
        batasPenggunaan: true,
        totalDigunakan: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Filter promo yang belum melebihi batas penggunaan
    return promos
      .filter((p) => p.batasPenggunaan === null || p.totalDigunakan < p.batasPenggunaan)
      .map(({ batasPenggunaan, totalDigunakan, ...rest }) => rest); // hapus field internal sebelum kirim ke client
  }

  async findOne(id: string) {
    const promosi = await this.prisma.promosi.findUnique({ where: { id } });
    if (!promosi) throw new NotFoundException('Promosi tidak ditemukan');
    return promosi;
  }

  async create(dto: CreatePromosiDto) {
    if (dto.kodeVoucher) {
      const existing = await this.prisma.promosi.findUnique({ where: { kodeVoucher: dto.kodeVoucher } });
      if (existing) throw new ConflictException('Kode voucher sudah digunakan');
    }
    return this.prisma.promosi.create({
      data: {
        ...dto,
        tanggalMulai: new Date(dto.tanggalMulai),
        tanggalSelesai: new Date(dto.tanggalSelesai),
      },
    });
  }

  async update(id: string, dto: UpdatePromosiDto) {
    await this.findOne(id);
    if (dto.kodeVoucher) {
      const existing = await this.prisma.promosi.findUnique({ where: { kodeVoucher: dto.kodeVoucher } });
      if (existing && existing.id !== id) throw new ConflictException('Kode voucher sudah digunakan');
    }
    return this.prisma.promosi.update({
      where: { id },
      data: {
        ...dto,
        tanggalMulai: dto.tanggalMulai ? new Date(dto.tanggalMulai) : undefined,
        tanggalSelesai: dto.tanggalSelesai ? new Date(dto.tanggalSelesai) : undefined,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.promosi.delete({ where: { id } });
  }

  async validasiVoucher(dto: ValidasiVoucherDto) {
    const promosi = await this.prisma.promosi.findUnique({ where: { kodeVoucher: dto.kodeVoucher } });
    if (!promosi) throw new NotFoundException('Kode voucher tidak ditemukan');
    if (!promosi.aktif) throw new BadRequestException('Kode voucher tidak aktif');

    const now = new Date();
    if (now < promosi.tanggalMulai) throw new BadRequestException('Kode voucher belum berlaku');
    if (now > promosi.tanggalSelesai) throw new BadRequestException('Kode voucher sudah kadaluarsa');

    if (dto.totalBelanja < promosi.minPembelian) {
      throw new BadRequestException(
        `Minimum pembelian untuk voucher ini adalah Rp ${promosi.minPembelian.toLocaleString('id-ID')}`,
      );
    }

    if (promosi.batasPenggunaan !== null && promosi.totalDigunakan >= promosi.batasPenggunaan) {
      throw new BadRequestException('Kode voucher sudah mencapai batas penggunaan');
    }

    let nilaiDiskon = 0;
    if (promosi.tipe === 'PERSEN') {
      nilaiDiskon = Math.floor((dto.totalBelanja * promosi.nilai) / 100);
      if (promosi.maxDiskon !== null && nilaiDiskon > promosi.maxDiskon) {
        nilaiDiskon = promosi.maxDiskon;
      }
    } else {
      nilaiDiskon = promosi.nilai;
    }

    const totalSetelahDiskon = Math.max(0, dto.totalBelanja - nilaiDiskon);

    return {
      valid: true,
      promosi,
      nilaiDiskon,
      totalSetelahDiskon,
    };
  }
}
