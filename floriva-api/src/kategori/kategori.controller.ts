import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { KategoriService } from './kategori.service';
import { CreateKategoriDto, UpdateKategoriDto } from './dto/kategori.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

// ── Public ────────────────────────────────────────────────────────────────────
@Controller('kategori')
export class KategoriPublicController {
  constructor(private readonly kategoriService: KategoriService) {}

  @Get()
  findAll() {
    return this.kategoriService.findAll(true); // aktif saja
  }
}

// ── Admin ─────────────────────────────────────────────────────────────────────
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin/kategori')
export class KategoriAdminController {
  constructor(private readonly kategoriService: KategoriService) {}

  @Get()
  findAll() {
    return this.kategoriService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.kategoriService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateKategoriDto) {
    return this.kategoriService.create(dto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateKategoriDto) {
    return this.kategoriService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.kategoriService.remove(id);
  }
}

