import { Controller, Get, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { PembayaranService, UpdatePembayaranDto } from './pembayaran.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CurrentUser } from '../auth/current-user.decorator';
import { Role, StatusPembayaran } from '@prisma/client';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin/pembayaran')
export class PembayaranController {
  constructor(private readonly pembayaranService: PembayaranService) {}

  @Get()
  findAll(@Query() query: { status?: StatusPembayaran }) {
    return this.pembayaranService.findAll(query);
  }

  @Get('ringkasan')
  getRingkasan() {
    return this.pembayaranService.getRingkasan();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.pembayaranService.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdatePembayaranDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.pembayaranService.update(id, dto, user?.id);
  }
}
