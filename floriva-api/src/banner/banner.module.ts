import { Module } from '@nestjs/common';
import { BannerService } from './banner.service';
import { BannerPublicController, BannerAdminController } from './banner.controller';

@Module({
  controllers: [BannerPublicController, BannerAdminController],
  providers: [BannerService],
  exports: [BannerService],
})
export class BannerModule {}
