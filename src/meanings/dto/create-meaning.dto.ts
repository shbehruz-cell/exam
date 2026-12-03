import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  Min,
  Max,
  IsOptional,
  IsString,
  MaxLength,
  IsNotEmpty,
  IsEnum,
  ValidateIf,
} from 'class-validator';
import { CefrLevel } from '../../generated/prisma/enums';

export class CreateMeaningDto {
  @ApiProperty({ type: 'integer', minimum: 1, maximum: 2147483647 })
  @IsInt()
  @Min(1)
  @Max(2147483647)
  word_id: number;

  @ApiPropertyOptional({ maxLength: 128, type: String, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  short_value?: string | null;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  value: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  normalized_value?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  notes?: string | null;

  @ApiPropertyOptional({
    nullable: true,
    enum: CefrLevel,
    enumName: 'CefrLevel',
  })
  @IsOptional()
  @IsEnum(CefrLevel)
  cefr_level?: CefrLevel | null;

  @ApiPropertyOptional({
    type: 'integer',
    minimum: -2147483648,
    maximum: 2147483647,
  })
  @ValidateIf((_object, value) => value !== undefined)
  @IsInt()
  @Min(-2147483648)
  @Max(2147483647)
  position?: number;
}
