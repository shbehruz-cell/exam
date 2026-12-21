import { Transform, Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsInt,
  Min,
  Max,
  ValidateIf,
} from 'class-validator';

export class QueryGameWordsDto {
  @ApiProperty({ type: 'integer', minimum: 1, maximum: 2147483647 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  dictionary_id: number;

  @ApiPropertyOptional({ type: 'integer', minimum: 4, maximum: 30 })
  @ValidateIf((_object, value) => value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(4)
  @Max(30)
  count?: number;

  @ApiPropertyOptional({ type: 'integer', minimum: 1, maximum: 2147483647 })
  @ValidateIf((_object, value) => value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  list_id?: number;

  @ApiPropertyOptional({ type: 'integer', minimum: 1, maximum: 2147483647 })
  @ValidateIf((_object, value) => value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  list_category_id?: number;

  @ApiPropertyOptional({ type: 'integer', minimum: 1, maximum: 2147483647 })
  @ValidateIf((_object, value) => value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  part_of_speech_id?: number;

  @ApiPropertyOptional({ enum: ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'] })
  @ValidateIf((_object, value) => value !== undefined)
  @IsIn(['a1', 'a2', 'b1', 'b2', 'c1', 'c2'])
  cefr_level?: 'a1' | 'a2' | 'b1' | 'b2' | 'c1' | 'c2';

  @ApiPropertyOptional({ enum: ['new', 'learning', 'learned'] })
  @ValidateIf((_object, value) => value !== undefined)
  @IsIn(['new', 'learning', 'learned'])
  status?: 'new' | 'learning' | 'learned';

  @ApiPropertyOptional({ type: String, example: '1,2,3' })
  @ValidateIf((_object, value) => value !== undefined)
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value
          .split(',')
          .filter((item) => item.trim() !== '')
          .map(Number)
      : value,
  )
  @IsArray()
  @ArrayMaxSize(30)
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(2147483647, { each: true })
  word_ids?: number[];
}
