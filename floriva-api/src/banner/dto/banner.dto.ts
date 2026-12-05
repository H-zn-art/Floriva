import { IsString, IsOptional, IsBoolean, IsInt, IsNotEmpty } from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';

export class CreateBannerDto {
  @IsString()
  @IsNotEmpty()
  judul: string;

  @IsString()
  @IsOptional()
  subjudul?: string;

  @IsString()
  @IsOptional()
  gambar?: string;

  @IsString()
  @IsOptional()
  linkTujuan?: string;

  @IsInt()
  @IsOptional()
  urutan?: number;

  @IsBoolean()
  @IsOptional()
  aktif?: boolean;
}

export class UpdateBannerDto extends PartialType(CreateBannerDto) {}
