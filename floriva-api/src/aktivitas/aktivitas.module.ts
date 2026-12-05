import { Module, Global } from '@nestjs/common';
import { AktivitasService } from './aktivitas.service';
import { AktivitasController } from './aktivitas.controller';

@Global()
@Module({
  controllers: [AktivitasController],
  providers: [AktivitasService],
  exports: [AktivitasService],
})
export class AktivitasModule {}
