import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  MaxLength,
  ValidateIf,
  IsBoolean,
} from 'class-validator';

export class CreateLanguageDto {
  @ApiProperty({ maxLength: 64 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  title: string;

  @ApiProperty({ maxLength: 64 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  native_title: string;

  @ApiProperty({ maxLength: 8 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(8)
  short_code: string;

  @ApiPropertyOptional()
  @ValidateIf((_object, value) => value !== undefined)
  @IsBoolean()
  is_rtl?: boolean;
}
