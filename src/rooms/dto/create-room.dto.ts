import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsInt,
  IsString,
  Length,
  Min,
  Max,
  ValidateIf,
} from 'class-validator';

export const ROOM_GAMES = ['race', 'truth', 'duel'] as const;

export const ROOM_MODES = ['classic', 'fastest', 'survival'] as const;

export const CEFR_LEVELS = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'] as const;

export type RoomGameType = (typeof ROOM_GAMES)[number];

export type RoomModeType = (typeof ROOM_MODES)[number];

export class CreateRoomDto {
  @ApiProperty({ type: 'integer', minimum: 1, maximum: 2147483647 })
  @IsInt()
  @Min(1)
  @Max(2147483647)
  dictionary_id: number;

  @ApiProperty({ enum: ROOM_GAMES })
  @IsIn(ROOM_GAMES)
  game: RoomGameType;

  @ApiPropertyOptional({ enum: ROOM_MODES })
  @ValidateIf((_object, value) => value !== undefined)
  @IsIn(ROOM_MODES)
  mode?: RoomModeType;

  @ApiPropertyOptional({ type: 'integer', minimum: 3, maximum: 20 })
  @ValidateIf((_object, value) => value !== undefined)
  @IsInt()
  @Min(3)
  @Max(20)
  rounds?: number;

  @ApiPropertyOptional({ type: 'integer', minimum: 5, maximum: 60 })
  @ValidateIf((_object, value) => value !== undefined)
  @IsInt()
  @Min(5)
  @Max(60)
  round_time?: number;

  @ApiPropertyOptional({ type: 'integer', minimum: 2, maximum: 20 })
  @ValidateIf((_object, value) => value !== undefined)
  @IsInt()
  @Min(2)
  @Max(20)
  max_players?: number;

  @ApiPropertyOptional({ minLength: 4, maxLength: 32, nullable: true })
  @ValidateIf((_object, value) => value !== undefined && value !== null)
  @IsString()
  @Length(4, 32)
  password?: string | null;

  @ApiPropertyOptional({ enum: CEFR_LEVELS, nullable: true })
  @ValidateIf((_object, value) => value !== undefined && value !== null)
  @IsIn(CEFR_LEVELS)
  cefr_level?: (typeof CEFR_LEVELS)[number] | null;
}
