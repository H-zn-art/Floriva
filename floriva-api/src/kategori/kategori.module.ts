import { Module } from '@nestjs/common';
import { KategoriService } from './kategori.service';
import { KategoriPublicController, KategoriAdminController } from './kategori.controller';

@Module({
  controllers: [KategoriPublicController, KategoriAdminController],
  providers: [KategoriService],
})
export class KategoriModule {}

