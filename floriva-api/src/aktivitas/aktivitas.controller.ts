import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AktivitasService } from './aktivitas.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin/aktivitas')
export class AktivitasController {
  constructor(private readonly aktivitasService: AktivitasService) {}

  @Get()
  findAll(
    @Query('aksi') aksi?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.aktivitasService.findAll({
      aksi,
      limit: limit ? parseInt(limit) : 50,
      offset: offset ? parseInt(offset) : 0,
    });
  }
}
