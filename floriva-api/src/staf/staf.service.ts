import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { IsString, IsEmail, IsOptional, IsEnum } from 'class-validator';

export class CreateStafDto {
  @IsString()
  nama: string;

  @IsEmail()
  email: string;

  @IsString()
  password: string;

  @IsOptional()
  @IsString()
  telepon?: string;

  @IsOptional()
  @IsEnum(Role)
  role?: Role;
}

export class UpdateStafDto {
  @IsOptional()
  @IsString()
  nama?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  telepon?: string;

  @IsOptional()
  @IsEnum(Role)
  role?: Role;

  @IsOptional()
  aktif?: boolean;
}

@Injectable()
export class StafService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        nama: true,
        email: true,
        role: true,
        telepon: true,
        foto: true,
        aktif: true,
        createdAt: true,
        _count: { select: { pesananDitugaskan: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        nama: true,
        email: true,
        role: true,
        telepon: true,
        foto: true,
        aktif: true,
        createdAt: true,
        pesananDitugaskan: {
          take: 5,
          orderBy: { createdAt: 'desc' },
          select: { id: true, nomorPesanan: true, statusPesanan: true },
        },
      },
    });
    if (!user) throw new NotFoundException('Staf tidak ditemukan');
    return user;
  }

  async create(dto: CreateStafDto) {
    if (dto.role && dto.role !== Role.STAF) {
      throw new ForbiddenException(
        'Admin tidak dapat menambahkan akun Admin lain. Hanya akun Staf yang dapat dibuat.',
      );
    }

    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) throw new ConflictException('Email sudah terdaftar');

    const hashedPassword = await bcrypt.hash(dto.password, 12);
    return this.prisma.user.create({
      data: {
        nama: dto.nama,
        email: dto.email,
        password: hashedPassword,
        telepon: dto.telepon,
        role: Role.STAF,
      },
      select: { id: true, nama: true, email: true, role: true, aktif: true },
    });
  }

  async update(id: string, dto: UpdateStafDto, currentUserId?: string) {
    const existing = await this.findOne(id);

    if (currentUserId && id === currentUserId && dto.aktif === false) {
      throw new ForbiddenException(
        'Anda tidak dapat menghapus atau menonaktifkan akun Anda sendiri.',
      );
    }

    if (dto.role !== undefined && dto.role !== existing.role) {
      throw new ForbiddenException(
        'Peran akun tidak dapat diubah melalui halaman Manajemen Staf.',
      );
    }

    const updateData: UpdateStafDto = {
      ...(dto.nama !== undefined && { nama: dto.nama }),
      ...(dto.email !== undefined && { email: dto.email }),
      ...(dto.telepon !== undefined && { telepon: dto.telepon }),
      ...(dto.aktif !== undefined && { aktif: dto.aktif }),
    };

    return this.prisma.user.update({
      where: { id },
      data: updateData,
      select: { id: true, nama: true, email: true, role: true, aktif: true },
    });
  }

  async resetPassword(id: string, newPassword: string) {
    await this.findOne(id);
    const hashed = await bcrypt.hash(newPassword, 12);
    return this.prisma.user.update({
      where: { id },
      data: { password: hashed },
      select: { id: true, nama: true },
    });
  }
}
