import { Type, Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  Min,
  Max,
  ValidateIf,
  IsBoolean,
  IsString,
  MaxLength,
  IsIn,
  IsArray,
  ArrayMaxSize,
} from 'class-validator';

const toList = (value: unknown): unknown =>
  typeof value === 'string'
    ? value
        .split(',')
        .map((item) => item.trim())
        .filter((item) => item !== '')
    : value;

export class QueryExploreWordsDto {
  @ApiPropertyOptional({ type: 'integer', minimum: 1, maximum: 2147483647 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  dictionary_id: number;

  @ApiPropertyOptional({ type: String, maxLength: 128 })
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(128)
  search?: string;

  @ApiPropertyOptional({ type: String, example: '1,2' })
  @ValidateIf((_object, value) => value !== undefined)
  @Transform(({ value }: { value: unknown }) => {
    const list = toList(value);
    return Array.isArray(list) ? list.map((item) => Number(item)) : list;
  })
  @IsArray()
  @ArrayMaxSize(100)
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(2147483647, { each: true })
  part_of_speech_ids?: number[];

  @ApiPropertyOptional({ type: String, example: 'a1,b2' })
  @ValidateIf((_object, value) => value !== undefined)
  @Transform(({ value }: { value: unknown }) => {
    const list = toList(value);
    return Array.isArray(list)
      ? list.map((item) => String(item).toLowerCase())
      : list;
  })
  @IsArray()
  @ArrayMaxSize(6)
  @IsIn(['a1', 'a2', 'b1', 'b2', 'c1', 'c2'], { each: true })
  cefr?: string[];

  @ApiPropertyOptional({ type: Boolean })
  @ValidateIf((_object, value) => value !== undefined)
  @Transform(({ value }: { value: unknown }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean()
  has_audio?: boolean;

  @ApiPropertyOptional({ enum: ['new', 'learning', 'learned'] })
  @ValidateIf((_object, value) => value !== undefined)
  @IsIn(['new', 'learning', 'learned'])
  status?: 'new' | 'learning' | 'learned';

  @ApiPropertyOptional({ enum: ['asc', 'desc'] })
  @ValidateIf((_object, value) => value !== undefined)
  @IsIn(['asc', 'desc'])
  sort?: 'asc' | 'desc';

  @ApiPropertyOptional({ type: 'integer', minimum: 0 })
  @ValidateIf((_object, value) => value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(2147483647)
  offset?: number;

  @ApiPropertyOptional({ type: 'integer', minimum: 1, maximum: 100 })
  @ValidateIf((_object, value) => value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}
