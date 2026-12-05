import { Controller, Get, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CurrentUser } from '../auth/current-user.decorator';
import { NotifikasiService } from './notifikasi.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin/notifikasi')
export class NotifikasiAdminController {
  constructor(private readonly notifikasiService: NotifikasiService) {}

  @Get()
  getAdminNotifikasi() {
    return this.notifikasiService.getAdminNotifikasi();
  }
}

@UseGuards(JwtAuthGuard)
@Controller('staf/notifikasi')
export class NotifikasiStafController {
  constructor(private readonly notifikasiService: NotifikasiService) {}

  @Get()
  getStafNotifikasi(@CurrentUser() user: { id: string }) {
    return this.notifikasiService.getStafNotifikasi(user.id);
  }
}
