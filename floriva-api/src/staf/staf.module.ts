import { Module } from '@nestjs/common';
import { StafService } from './staf.service';
import { StafController } from './staf.controller';

@Module({
  controllers: [StafController],
  providers: [StafService],
})
export class StafModule {}

