import { Module } from '@nestjs/common';
import { PromosiService } from './promosi.service';
import { PromosiPublicController, PromosiAdminController } from './promosi.controller';

@Module({
  controllers: [PromosiPublicController, PromosiAdminController],
  providers: [PromosiService],
  exports: [PromosiService],
})
export class PromosiModule {}
