import {
  Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request,
} from '@nestjs/common';
import { ProdukService } from './produk.service';
import { CreateProdukDto, UpdateProdukDto } from './dto/produk.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

// ── Public endpoints ──────────────────────────────────────────────────────────
@Controller('produk')
export class ProdukPublicController {
  constructor(private readonly produkService: ProdukService) {}

  @Get()
  findAll(@Query() query: { kategori?: string; search?: string; featured?: string }) {
    return this.produkService.findAllPublic(query);
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.produkService.findOneBySlug(slug);
  }
}

// ── Admin endpoints ───────────────────────────────────────────────────────────
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin/produk')
export class ProdukAdminController {
  constructor(private readonly produkService: ProdukService) {}

  @Get()
  findAll(@Query() query: { kategoriId?: string; search?: string; aktif?: string }) {
    return this.produkService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.produkService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateProdukDto) {
    return this.produkService.create(dto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateProdukDto) {
    return this.produkService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.produkService.remove(id);
  }

  @Put(':id/stok')
  updateStok(
    @Param('id') id: string,
    @Body() body: { perubahan: number; keterangan?: string },
    @Request() req: any,
  ) {
    return this.produkService.updateStok(id, body.perubahan, body.keterangan, req.user?.id);
  }
}

