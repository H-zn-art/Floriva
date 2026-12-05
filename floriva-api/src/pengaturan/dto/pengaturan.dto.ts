import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class UpsertPengaturanDto {
  @IsString()
  @IsNotEmpty()
  kunci: string;

  @IsString()
  @IsNotEmpty()
  nilai: string;

  @IsString()
  @IsOptional()
  deskripsi?: string;
}
