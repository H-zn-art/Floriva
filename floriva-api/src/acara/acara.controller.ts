import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { AcaraService } from './acara.service';
import { CreateAcaraDto, UpdateAcaraDto } from './dto/acara.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

// ── Public ────────────────────────────────────────────────────────────────────
@Controller('acara')
export class AcaraPublicController {
  constructor(private readonly acaraService: AcaraService) {}

  @Get()
  findAll() {
    return this.acaraService.findAll(true); // aktif saja
  }

  @Get(':slug')
  findBySlug(@Param('slug') slug: string) {
    return this.acaraService.findBySlug(slug);
  }
}

// ── Admin ─────────────────────────────────────────────────────────────────────
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin/acara')
export class AcaraAdminController {
  constructor(private readonly acaraService: AcaraService) {}

  @Get()
  findAll() {
    return this.acaraService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.acaraService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateAcaraDto) {
    return this.acaraService.create(dto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateAcaraDto) {
    return this.acaraService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.acaraService.remove(id);
  }

  @Post(':id/produk/:produkId')
  assignProduk(@Param('id') id: string, @Param('produkId') produkId: string) {
    return this.acaraService.assignProduk(id, produkId);
  }

  @Delete(':id/produk/:produkId')
  unassignProduk(@Param('id') id: string, @Param('produkId') produkId: string) {
    return this.acaraService.unassignProduk(id, produkId);
  }
}
