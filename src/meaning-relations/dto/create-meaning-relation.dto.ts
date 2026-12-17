import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsInt, Min, Max } from 'class-validator';

export const RELATION_TYPES = [
  'synonym',
  'antonym',
  'hyponym',
  'hypernym',
  'related',
] as const;

export type RelationType = (typeof RELATION_TYPES)[number];

export class CreateMeaningRelationDto {
  @ApiProperty({ type: 'integer', minimum: 1, maximum: 2147483647 })
  @IsInt()
  @Min(1)
  @Max(2147483647)
  meaning_id: number;

  @ApiProperty({ type: 'integer', minimum: 1, maximum: 2147483647 })
  @IsInt()
  @Min(1)
  @Max(2147483647)
  related_word_id: number;

  @ApiProperty({ enum: RELATION_TYPES })
  @IsIn(RELATION_TYPES)
  type: RelationType;
}
