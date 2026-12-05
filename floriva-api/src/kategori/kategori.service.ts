import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateKategoriDto, UpdateKategoriDto } from './dto/kategori.dto';

@Injectable()
export class KategoriService {
  constructor(private prisma: PrismaService) {}

  async findAll(aktifOnly = false) {
    const where = aktifOnly ? { aktif: true } : {};
    return this.prisma.kategori.findMany({
      where,
      include: { _count: { select: { produk: { where: { aktif: true } } } } },
      orderBy: { urutan: 'asc' },
    });
  }

  async findOne(id: string) {
    const kategori = await this.prisma.kategori.findUnique({ where: { id } });
    if (!kategori) throw new NotFoundException('Kategori tidak ditemukan');
    return kategori;
  }

  async create(dto: CreateKategoriDto) {
    const existing = await this.prisma.kategori.findUnique({ where: { slug: dto.slug } });
    if (existing) throw new ConflictException('Slug kategori sudah digunakan');
    return this.prisma.kategori.create({ data: dto });
  }

  async update(id: string, dto: UpdateKategoriDto) {
    await this.findOne(id);
    return this.prisma.kategori.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.kategori.update({ where: { id }, data: { aktif: false } });
  }
}

