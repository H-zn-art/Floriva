import { Module } from '@nestjs/common';
import { NotifikasiService } from './notifikasi.service';
import {
  NotifikasiAdminController,
  NotifikasiStafController,
} from './notifikasi.controller';

@Module({
  controllers: [NotifikasiAdminController, NotifikasiStafController],
  providers: [NotifikasiService],
})
export class NotifikasiModule {}
