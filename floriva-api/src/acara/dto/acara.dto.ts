import { IsString, IsOptional, IsBoolean, IsInt, IsNotEmpty } from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';

export class CreateAcaraDto {
  @IsString() @IsNotEmpty() nama: string;
  @IsString() @IsNotEmpty() slug: string;
  @IsString() @IsOptional() deskripsi?: string;
  @IsString() @IsOptional() icon?: string;
  @IsBoolean() @IsOptional() aktif?: boolean;
  @IsInt() @IsOptional() @Type(() => Number) urutan?: number;
}

export class UpdateAcaraDto extends PartialType(CreateAcaraDto) {}

export class AssignProdukDto {
  @IsString() @IsNotEmpty() produkId: string;
}
