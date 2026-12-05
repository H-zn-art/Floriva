import { Module } from '@nestjs/common';
import { AcaraService } from './acara.service';
import { AcaraPublicController, AcaraAdminController } from './acara.controller';

@Module({
  controllers: [AcaraPublicController, AcaraAdminController],
  providers: [AcaraService],
  exports: [AcaraService],
})
export class AcaraModule {}
