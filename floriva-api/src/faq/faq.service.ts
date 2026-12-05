import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFaqDto, UpdateFaqDto } from './dto/faq.dto';

@Injectable()
export class FaqService {
  constructor(private prisma: PrismaService) {}

  async findAll(aktifOnly = false, kategori?: string) {
    const where: any = aktifOnly ? { aktif: true } : {};
    if (kategori) where.kategori = kategori;
    return this.prisma.fAQ.findMany({
      where,
      orderBy: [{ kategori: 'asc' }, { urutan: 'asc' }],
    });
  }

  async findOne(id: string) {
    const faq = await this.prisma.fAQ.findUnique({ where: { id } });
    if (!faq) throw new NotFoundException('FAQ tidak ditemukan');
    return faq;
  }

  async create(dto: CreateFaqDto) {
    return this.prisma.fAQ.create({ data: dto });
  }

  async update(id: string, dto: UpdateFaqDto) {
    await this.findOne(id);
    return this.prisma.fAQ.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.fAQ.delete({ where: { id } });
  }
}
