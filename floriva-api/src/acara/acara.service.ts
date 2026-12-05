import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAcaraDto, UpdateAcaraDto } from './dto/acara.dto';

@Injectable()
export class AcaraService {
  constructor(private prisma: PrismaService) {}

  async findAll(aktifOnly = false) {
    const where = aktifOnly ? { aktif: true } : {};
    return this.prisma.acara.findMany({
      where,
      include: { _count: { select: { produkAcara: true } } },
      orderBy: { urutan: 'asc' },
    });
  }

  async findOne(id: string) {
    const acara = await this.prisma.acara.findUnique({
      where: { id },
      include: {
        produkAcara: {
          include: { produk: true },
        },
      },
    });
    if (!acara) throw new NotFoundException('Acara tidak ditemukan');
    return acara;
  }

  async findBySlug(slug: string) {
    const acara = await this.prisma.acara.findUnique({
      where: { slug },
      include: {
        produkAcara: {
          include: { produk: true },
          where: { produk: { aktif: true } },
        },
      },
    });
    if (!acara) throw new NotFoundException('Acara tidak ditemukan');
    return acara;
  }

  async create(dto: CreateAcaraDto) {
    const existing = await this.prisma.acara.findUnique({ where: { slug: dto.slug } });
    if (existing) throw new ConflictException('Slug acara sudah digunakan');
    return this.prisma.acara.create({ data: dto });
  }

  async update(id: string, dto: UpdateAcaraDto) {
    await this.findOne(id);
    if (dto.slug) {
      const existing = await this.prisma.acara.findUnique({ where: { slug: dto.slug } });
      if (existing && existing.id !== id) throw new ConflictException('Slug acara sudah digunakan');
    }
    return this.prisma.acara.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.acara.delete({ where: { id } });
  }

  async assignProduk(acaraId: string, produkId: string) {
    await this.findOne(acaraId);
    const produk = await this.prisma.produk.findUnique({ where: { id: produkId } });
    if (!produk) throw new NotFoundException('Produk tidak ditemukan');
    const existing = await this.prisma.produkAcara.findUnique({
      where: { produkId_acaraId: { produkId, acaraId } },
    });
    if (existing) throw new ConflictException('Produk sudah ditambahkan ke acara ini');
    return this.prisma.produkAcara.create({ data: { produkId, acaraId } });
  }

  async unassignProduk(acaraId: string, produkId: string) {
    const existing = await this.prisma.produkAcara.findUnique({
      where: { produkId_acaraId: { produkId, acaraId } },
    });
    if (!existing) throw new NotFoundException('Produk tidak ditemukan di acara ini');
    return this.prisma.produkAcara.delete({
      where: { produkId_acaraId: { produkId, acaraId } },
    });
  }
}
