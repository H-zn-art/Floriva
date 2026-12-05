import { Module } from '@nestjs/common';
import { PesananService } from './pesanan.service';
import {
  PesananPublicController,
  PesananAdminController,
  PesananStafController,
} from './pesanan.controller';
import { AktivitasModule } from '../aktivitas/aktivitas.module';

@Module({
  imports: [AktivitasModule],
  controllers: [PesananPublicController, PesananAdminController, PesananStafController],
  providers: [PesananService],
  exports: [PesananService],
})
export class PesananModule {}

