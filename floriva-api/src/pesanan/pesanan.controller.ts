import {
  Controller, Get, Post, Put, Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { PesananService } from './pesanan.service';
import { CreatePesananDto, UpdateStatusPesananDto, LaporKendalaDto } from './dto/pesanan.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CurrentUser } from '../auth/current-user.decorator';
import { Role, StatusPesanan } from '@prisma/client';

// ── Public endpoints ──────────────────────────────────────────────────────────
@Controller('pesanan')
export class PesananPublicController {
  constructor(private readonly pesananService: PesananService) {}

  @Post()
  create(@Body() dto: CreatePesananDto) {
    return this.pesananService.create(dto);
  }

  @Get(':nomorPesanan/lacak')
  lacak(@Param('nomorPesanan') nomorPesanan: string) {
    return this.pesananService.findByNomorPesanan(nomorPesanan);
  }
}

// ── Admin endpoints ───────────────────────────────────────────────────────────
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin/pesanan')
export class PesananAdminController {
  constructor(private readonly pesananService: PesananService) {}

  @Get()
  findAll(@Query() query: { status?: StatusPesanan; search?: string; stafId?: string }) {
    return this.pesananService.findAll(query);
  }

  @Get('statistik')
  getStatistik() {
    return this.pesananService.getStatistik();
  }

  // ── Kendala: harus di atas @Get(':id') agar tidak bentrok ──────────────────
  @Get('kendala/semua')
  getAllKendala() {
    return this.pesananService.getAllKendala();
  }

  @Put('kendala/:kendalaId/selesai')
  resolveKendala(@Param('kendalaId') kendalaId: string) {
    return this.pesananService.resolveKendala(kendalaId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.pesananService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreatePesananDto, @CurrentUser() user: { id: string }) {
    return this.pesananService.create(dto, user?.id);
  }

  @Put(':id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateStatusPesananDto, @CurrentUser() user: { id: string }) {
    return this.pesananService.updateStatus(id, dto, user?.id);
  }
}

// ── Staf endpoints ────────────────────────────────────────────────────────────
@UseGuards(JwtAuthGuard)
@Controller('staf/pesanan')
export class PesananStafController {
  constructor(private readonly pesananService: PesananService) {}

  @Get()
  findMyOrders(
    @CurrentUser() user: { id: string },
    @Query() query: { status?: StatusPesanan },
  ) {
    return this.pesananService.findByStaf(user.id, query);
  }

  // ── Kendala: harus di atas @Get(':id') agar tidak bentrok ──────────────────
  @Get('kendala/semua')
  getAllKendala() {
    return this.pesananService.getAllKendala();
  }

  @Put('kendala/:kendalaId/selesai')
  resolveKendala(@Param('kendalaId') kendalaId: string) {
    return this.pesananService.resolveKendala(kendalaId);
  }

  // ── Route dinamis (harus di bawah route statis) ─────────────────────────────
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.pesananService.findOne(id);
  }

  @Put(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateStatusPesananDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.pesananService.updateStatusByStaf(id, dto, user?.id);
  }

  @Post(':id/kendala')
  laporKendala(
    @Param('id') id: string,
    @Body() dto: LaporKendalaDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.pesananService.laporKendala(id, dto, user?.id);
  }
}

