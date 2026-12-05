import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ProdukModule } from './produk/produk.module';
import { KategoriModule } from './kategori/kategori.module';
import { PesananModule } from './pesanan/pesanan.module';
import { PembayaranModule } from './pembayaran/pembayaran.module';
import { StafModule } from './staf/staf.module';
import { LaporanModule } from './laporan/laporan.module';
import { FotoModule } from './foto/foto.module';
import { AcaraModule } from './acara/acara.module';
import { BannerModule } from './banner/banner.module';
import { PromosiModule } from './promosi/promosi.module';
import { FaqModule } from './faq/faq.module';
import { PengaturanModule } from './pengaturan/pengaturan.module';
import { UploadModule } from './upload/upload.module';
import { AktivitasModule } from './aktivitas/aktivitas.module';
import { NotifikasiModule } from './notifikasi/notifikasi.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    AktivitasModule,
    ProdukModule,
    KategoriModule,
    PesananModule,
    PembayaranModule,
    StafModule,
    LaporanModule,
    FotoModule,
    AcaraModule,
    BannerModule,
    PromosiModule,
    FaqModule,
    PengaturanModule,
    UploadModule,
    NotifikasiModule,
  ],
})
export class AppModule {}
