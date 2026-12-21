import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsIn, Min, Max } from 'class-validator';

export const GAME_TYPES = ['quiz', 'match', 'spelling'] as const;

export type GameType = (typeof GAME_TYPES)[number];

export class CreateGameResultDto {
  @ApiProperty({ type: 'integer', minimum: 1, maximum: 2147483647 })
  @IsInt()
  @Min(1)
  @Max(2147483647)
  dictionary_id: number;

  @ApiProperty({ enum: GAME_TYPES })
  @IsIn(GAME_TYPES)
  game: GameType;

  @ApiProperty({ type: 'integer', minimum: 0, maximum: 100 })
  @IsInt()
  @Min(0)
  @Max(100)
  correct: number;

  @ApiProperty({ type: 'integer', minimum: 1, maximum: 100 })
  @IsInt()
  @Min(1)
  @Max(100)
  total: number;

  @ApiProperty({ type: 'integer', minimum: 1, maximum: 3600 })
  @IsInt()
  @Min(1)
  @Max(3600)
  duration: number;
}
