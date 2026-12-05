import { Module } from '@nestjs/common';
import { PembayaranService } from './pembayaran.service';
import { PembayaranController } from './pembayaran.controller';
import { AktivitasModule } from '../aktivitas/aktivitas.module';

@Module({
  imports: [AktivitasModule],
  controllers: [PembayaranController],
  providers: [PembayaranService],
})
export class PembayaranModule {}
