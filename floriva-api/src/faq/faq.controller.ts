import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Query } from '@nestjs/common';
import { FaqService } from './faq.service';
import { CreateFaqDto, UpdateFaqDto } from './dto/faq.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

// ── Public ────────────────────────────────────────────────────────────────────
@Controller('faq')
export class FaqPublicController {
  constructor(private readonly faqService: FaqService) {}

  @Get()
  findAll(@Query('kategori') kategori?: string) {
    return this.faqService.findAll(true, kategori); // aktif saja
  }
}

// ── Admin ─────────────────────────────────────────────────────────────────────
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin/faq')
export class FaqAdminController {
  constructor(private readonly faqService: FaqService) {}

  @Get()
  findAll(@Query('kategori') kategori?: string) {
    return this.faqService.findAll(false, kategori);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.faqService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateFaqDto) {
    return this.faqService.create(dto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateFaqDto) {
    return this.faqService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.faqService.remove(id);
  }
}
