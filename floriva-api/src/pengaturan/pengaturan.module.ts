import { Module } from '@nestjs/common';
import { PengaturanService } from './pengaturan.service';
import { PengaturanPublicController, PengaturanAdminController } from './pengaturan.controller';

@Module({
  controllers: [PengaturanPublicController, PengaturanAdminController],
  providers: [PengaturanService],
  exports: [PengaturanService],
})
export class PengaturanModule {}
