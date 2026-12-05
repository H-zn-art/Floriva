import { IsString, IsOptional, IsBoolean, IsInt, IsNotEmpty } from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';

export class CreateFaqDto {
  @IsString()
  @IsNotEmpty()
  pertanyaan: string;

  @IsString()
  @IsNotEmpty()
  jawaban: string;

  @IsString()
  @IsOptional()
  kategori?: string;

  @IsInt()
  @IsOptional()
  urutan?: number;

  @IsBoolean()
  @IsOptional()
  aktif?: boolean;
}

export class UpdateFaqDto extends PartialType(CreateFaqDto) {}
