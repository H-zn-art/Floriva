import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { PengaturanService } from './pengaturan.service';
import { UpsertPengaturanDto } from './dto/pengaturan.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

// ── Public ────────────────────────────────────────────────────────────────────
@Controller('pengaturan')
export class PengaturanPublicController {
  constructor(private readonly pengaturanService: PengaturanService) {}

  @Get(':kunci')
  findByKunci(@Param('kunci') kunci: string) {
    return this.pengaturanService.findByKunci(kunci);
  }
}

// ── Admin ─────────────────────────────────────────────────────────────────────
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin/pengaturan')
export class PengaturanAdminController {
  constructor(private readonly pengaturanService: PengaturanService) {}

  @Get()
  findAll() {
    return this.pengaturanService.findAll();
  }

  @Get(':kunci')
  findByKunci(@Param('kunci') kunci: string) {
    return this.pengaturanService.findByKunci(kunci);
  }

  @Post()
  upsert(@Body() dto: UpsertPengaturanDto) {
    return this.pengaturanService.upsert(dto);
  }

  @Post('bulk')
  upsertMany(@Body() dtos: UpsertPengaturanDto[]) {
    return this.pengaturanService.upsertMany(dtos);
  }

  @Delete(':kunci')
  remove(@Param('kunci') kunci: string) {
    return this.pengaturanService.remove(kunci);
  }
}
