import { IsString, IsNumber, IsOptional, IsBoolean, IsArray, Min } from 'class-validator';

export class CreateProdukDto {
  @IsString()
  nama: string;

  @IsString()
  slug: string;

  @IsOptional()
  @IsString()
  deskripsi?: string;

  @IsNumber()
  @Min(0)
  harga: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  hargaCoret?: number;

  @IsNumber()
  @Min(0)
  stok: number;

  @IsOptional()
  @IsString()
  gambar?: string;

  @IsString()
  kategoriId: string;

  @IsOptional()
  @IsBoolean()
  aktif?: boolean;

  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  acaraIds?: string[];
}

export class UpdateProdukDto {
  @IsOptional()
  @IsString()
  nama?: string;

  @IsOptional()
  @IsString()
  deskripsi?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  harga?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  hargaCoret?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  stok?: number;

  @IsOptional()
  @IsString()
  gambar?: string;

  @IsOptional()
  @IsString()
  kategoriId?: string;

  @IsOptional()
  @IsBoolean()
  aktif?: boolean;

  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  acaraIds?: string[];
}

