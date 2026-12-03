import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min, Max, IsString, IsNotEmpty } from 'class-validator';

export class CreateExampleDto {
  @ApiProperty({ type: 'integer', minimum: 1, maximum: 2147483647 })
  @IsInt()
  @Min(1)
  @Max(2147483647)
  meaning_id: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  value: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  usage: string;
}
