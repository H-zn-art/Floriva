import { IsString, IsNumber, IsOptional, IsArray, ValidateNested, Min, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { StatusPesanan } from '@prisma/client';

export class ItemPesananDto {
  @IsString()
  produkId: string;

  @IsString()
  namaProduk: string;

  @IsNumber()
  harga: number;

  @IsNumber()
  @Min(1)
  jumlah: number;
}

export class CreatePesananDto {
  @IsString()
  namaPelanggan: string;

  @IsString()
  telepon: string;

  @IsOptional()
  @IsString()
  alamatPengiriman?: string;

  @IsOptional()
  @IsString()
  catatan?: string;

  @IsOptional()
  @IsString()
  tanggalKirim?: string; // ISO date string dari frontend

  @IsOptional()
  @IsString()
  kodeVoucher?: string;

  @IsOptional()
  @IsNumber()
  diskon?: number;

  @IsOptional()
  @IsString()
  assignedStafId?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItemPesananDto)
  items: ItemPesananDto[];
}

export class UpdateStatusPesananDto {
  @IsString()
  statusPesanan: string;

  @IsOptional()
  assignedStafId?: string | null;

  @IsOptional()
  @IsString()
  catatan?: string;
}

export class LaporKendalaDto {
  @IsString()
  deskripsi: string;
}

