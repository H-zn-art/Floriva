import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { LaporanService } from './laporan.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin/laporan')
export class LaporanController {
  constructor(private readonly laporanService: LaporanService) {}

  @Get('dashboard')
  getDashboard() {
    return this.laporanService.getDashboardSummary();
  }

  @Get('bulanan')
  getBulanan(@Query('tahun') tahun?: string) {
    const year = tahun ? parseInt(tahun) : new Date().getFullYear();
    return this.laporanService.getLaporanBulanan(year);
  }

  @Get('produk-terlaris')
  getProdukTerlaris(@Query('limit') limit?: string) {
    return this.laporanService.getProdukTerlaris(limit ? parseInt(limit) : 10);
  }
}

