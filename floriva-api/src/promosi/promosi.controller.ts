import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { PromosiService } from './promosi.service';
import { CreatePromosiDto, UpdatePromosiDto, ValidasiVoucherDto } from './dto/promosi.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

// ── Public ────────────────────────────────────────────────────────────────────
@Controller('promosi')
export class PromosiPublicController {
  constructor(private readonly promosiService: PromosiService) {}

  /** Daftar promo/voucher yang sedang aktif & berlaku — untuk ditampilkan ke customer */
  @Get('aktif')
  findAktif() {
    return this.promosiService.findAktifPublic();
  }

  @Post('validasi-voucher')
  validasiVoucher(@Body() dto: ValidasiVoucherDto) {
    return this.promosiService.validasiVoucher(dto);
  }
}

// ── Admin ─────────────────────────────────────────────────────────────────────
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin/promosi')
export class PromosiAdminController {
  constructor(private readonly promosiService: PromosiService) {}

  @Get()
  findAll() {
    return this.promosiService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.promosiService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreatePromosiDto) {
    return this.promosiService.create(dto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdatePromosiDto) {
    return this.promosiService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.promosiService.remove(id);
  }
}
