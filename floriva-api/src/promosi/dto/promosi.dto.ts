import { IsString, IsOptional, IsBoolean, IsInt, IsNotEmpty, IsDateString, IsNumber } from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';

export class CreatePromosiDto {
  @IsString()
  @IsNotEmpty()
  nama: string;

  @IsString()
  @IsOptional()
  deskripsi?: string;

  @IsString()
  @IsNotEmpty()
  tipe: string; // PERSEN | NOMINAL

  @IsInt()
  nilai: number;

  @IsString()
  @IsOptional()
  kodeVoucher?: string;

  @IsInt()
  @IsOptional()
  minPembelian?: number;

  @IsInt()
  @IsOptional()
  maxDiskon?: number;

  @IsInt()
  @IsOptional()
  batasPenggunaan?: number;

  @IsDateString()
  tanggalMulai: string;

  @IsDateString()
  tanggalSelesai: string;

  @IsBoolean()
  @IsOptional()
  aktif?: boolean;
}

export class UpdatePromosiDto extends PartialType(CreatePromosiDto) {}

export class ValidasiVoucherDto {
  @IsString()
  @IsNotEmpty()
  kodeVoucher: string;

  @IsInt()
  totalBelanja: number;
}
