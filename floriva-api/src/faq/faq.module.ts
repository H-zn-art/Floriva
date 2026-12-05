import { Module } from '@nestjs/common';
import { FaqService } from './faq.service';
import { FaqPublicController, FaqAdminController } from './faq.controller';

@Module({
  controllers: [FaqPublicController, FaqAdminController],
  providers: [FaqService],
  exports: [FaqService],
})
export class FaqModule {}
