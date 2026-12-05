import { Module } from '@nestjs/common';
import { ProdukService } from './produk.service';
import { ProdukPublicController, ProdukAdminController } from './produk.controller';

@Module({
  controllers: [ProdukPublicController, ProdukAdminController],
  providers: [ProdukService],
  exports: [ProdukService],
})
export class ProdukModule {}

