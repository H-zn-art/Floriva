import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { StafService, CreateStafDto, UpdateStafDto } from './staf.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CurrentUser } from '../auth/current-user.decorator';
import { Role } from '@prisma/client';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin/staf')
export class StafController {
  constructor(private readonly stafService: StafService) {}

  @Get()
  findAll() {
    return this.stafService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.stafService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateStafDto) {
    return this.stafService.create(dto);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateStafDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.stafService.update(id, dto, user?.id);
  }

  @Put(':id/reset-password')
  resetPassword(@Param('id') id: string, @Body() body: { password: string }) {
    return this.stafService.resetPassword(id, body.password);
  }
}
