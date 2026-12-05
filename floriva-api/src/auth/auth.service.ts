import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { AktivitasService } from '../aktivitas/aktivitas.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private aktivitasService: AktivitasService,
  ) {}

  async login(loginDto: LoginDto, ip?: string) {
    const { email, password } = loginDto;

    // Cari user berdasarkan email
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Email atau password salah');
    }

    if (!user.aktif) {
      throw new UnauthorizedException('Akun tidak aktif. Hubungi admin.');
    }

    // Verifikasi password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Email atau password salah');
    }

    // Buat JWT token
    const payload = { sub: user.id, email: user.email, role: user.role };
    const token = this.jwtService.sign(payload);

    // Log aktivitas login
    await this.aktivitasService.catat({
      userId: user.id,
      aksi: 'USER_LOGIN',
      detail: `${user.nama} (${user.role}) berhasil masuk ke sistem`,
      ip,
    });

    return {
      accessToken: token,
      user: {
        id: user.id,
        nama: user.nama,
        email: user.email,
        role: user.role,
        foto: user.foto,
      },
    };
  }

  async logout(userId: string, ip?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, nama: true, role: true },
    });

    if (user) {
      await this.aktivitasService.catat({
        userId: user.id,
        aksi: 'USER_LOGOUT',
        detail: `${user.nama} (${user.role}) keluar dari sistem`,
        ip,
      });
    }

    return { message: 'Logout berhasil' };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        nama: true,
        email: true,
        role: true,
        telepon: true,
        foto: true,
        aktif: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('User tidak ditemukan');
    }

    return user;
  }
}
