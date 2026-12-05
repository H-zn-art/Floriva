import { Controller, Get, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { FotoService } from './foto.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('staf/foto')
export class FotoController {
  constructor(private readonly fotoService: FotoService) {}

  @Post()
  upload(
    @CurrentUser() user: { id: string },
    @Body() body: { pesananId: string; url: string; keterangan?: string },
  ) {
    return this.fotoService.uploadFoto(user.id, body.pesananId, body.url, body.keterangan);
  }

  @Get('saya')
  getMyFotos(@CurrentUser() user: { id: string }) {
    return this.fotoService.getFotoByStaf(user.id);
  }

  @Get('pesanan/:pesananId')
  getByPesanan(@Param('pesananId') pesananId: string) {
    return this.fotoService.getFotoByPesanan(pesananId);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.fotoService.deleteFoto(id);
  }
}

