import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  Min,
  Max,
  ValidateIf,
  IsString,
  MaxLength,
} from 'class-validator';

export class QueryExploreDto {
  @ApiPropertyOptional({ type: 'integer', minimum: 1, maximum: 2147483647 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  dictionary_id: number;
}

export class QueryExploreSimilarDto extends QueryExploreDto {
  @ApiPropertyOptional({ type: String, maxLength: 128 })
  @IsString()
  @MaxLength(128)
  q: string;

  @ApiPropertyOptional({ type: 'integer', minimum: 1, maximum: 20 })
  @ValidateIf((_object, value) => value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(20)
  limit?: number;
}
