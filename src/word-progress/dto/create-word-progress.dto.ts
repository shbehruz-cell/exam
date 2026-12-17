import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsIn, Min, Max } from 'class-validator';

export class CreateWordProgressDto {
  @ApiProperty({ type: 'integer', minimum: 1, maximum: 2147483647 })
  @IsInt()
  @Min(1)
  @Max(2147483647)
  word_id: number;

  @ApiProperty({ enum: ['learning', 'learned'] })
  @IsIn(['learning', 'learned'])
  status: 'learning' | 'learned';
}
