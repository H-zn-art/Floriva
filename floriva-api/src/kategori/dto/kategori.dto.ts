import { IsString, IsOptional, IsBoolean, IsNumber } from 'class-validator';

export class CreateKategoriDto {
  @IsString()
  nama: string;

  @IsString()
  slug: string;

  @IsOptional()
  @IsString()
  deskripsi?: string;

  @IsOptional()
  @IsString()
  gambar?: string;

  @IsOptional()
  @IsNumber()
  urutan?: number;

  @IsOptional()
  @IsBoolean()
  aktif?: boolean;
}

export class UpdateKategoriDto {
  @IsOptional()
  @IsString()
  nama?: string;

  @IsOptional()
  @IsString()
  deskripsi?: string;

  @IsOptional()
  @IsString()
  gambar?: string;

  @IsOptional()
  @IsNumber()
  urutan?: number;

  @IsOptional()
  @IsBoolean()
  aktif?: boolean;
}

