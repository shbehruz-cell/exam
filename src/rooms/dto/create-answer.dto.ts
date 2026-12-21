import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, Length, Min, Max } from 'class-validator';

export class CreateAnswerDto {
  @ApiProperty({ type: 'integer', minimum: 0, maximum: 19 })
  @IsInt()
  @Min(0)
  @Max(19)
  round: number;

  @ApiProperty({ minLength: 1, maxLength: 128 })
  @IsString()
  @Length(1, 128)
  answer: string;
}
