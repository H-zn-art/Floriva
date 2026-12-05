import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpsertPengaturanDto } from './dto/pengaturan.dto';

@Injectable()
export class PengaturanService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.pengaturanToko.findMany({
      orderBy: { kunci: 'asc' },
    });
  }

  async findByKunci(kunci: string) {
    const setting = await this.prisma.pengaturanToko.findUnique({ where: { kunci } });
    if (!setting) throw new NotFoundException(`Pengaturan '${kunci}' tidak ditemukan`);
    return setting;
  }

  async upsert(dto: UpsertPengaturanDto) {
    return this.prisma.pengaturanToko.upsert({
      where: { kunci: dto.kunci },
      update: { nilai: dto.nilai, deskripsi: dto.deskripsi },
      create: { kunci: dto.kunci, nilai: dto.nilai, deskripsi: dto.deskripsi },
    });
  }

  async upsertMany(dtos: UpsertPengaturanDto[]) {
    const results = await Promise.all(dtos.map((dto) => this.upsert(dto)));
    return results;
  }

  async remove(kunci: string) {
    await this.findByKunci(kunci);
    return this.prisma.pengaturanToko.delete({ where: { kunci } });
  }
}
