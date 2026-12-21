import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  Min,
  Max,
  IsString,
  MaxLength,
  IsIn,
  IsBoolean,
  ValidateIf,
} from 'class-validator';

export class UpdateSettingsDto {
  @ApiPropertyOptional({
    type: 'integer',
    minimum: 1,
    maximum: 2147483647,
    nullable: true,
  })
  @ValidateIf((_object, value) => value !== undefined && value !== null)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  default_dictionary_id?: number | null;

  @ApiPropertyOptional({ type: String, maxLength: 32, nullable: true })
  @ValidateIf((_object, value) => value !== undefined && value !== null)
  @IsString()
  @MaxLength(32)
  pronunciation?: string | null;

  @ApiPropertyOptional({ enum: [10, 20, 30, 50] })
  @ValidateIf((_object, value) => value !== undefined)
  @IsInt()
  @IsIn([10, 20, 30, 50])
  daily_goal?: number;

  @ApiPropertyOptional({ type: Boolean })
  @ValidateIf((_object, value) => value !== undefined)
  @IsBoolean()
  is_private?: boolean;
}
