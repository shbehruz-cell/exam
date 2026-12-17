import { Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayMaxSize, IsArray, IsInt, Min, Max, ValidateIf } from 'class-validator';

export class QueryWordProgressDto {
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
  @ArrayMaxSize(1000)
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(2147483647, { each: true })
  word_ids?: number[];
}
