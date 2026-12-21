import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsString, Length, ValidateIf } from 'class-validator';

export class JoinRoomDto {
  @ApiProperty({ minLength: 6, maxLength: 6, example: 'K7M2QX' })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @IsString()
  @Length(6, 6)
  code: string;

  @ApiPropertyOptional({ maxLength: 32 })
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @Length(1, 32)
  password?: string;
}
