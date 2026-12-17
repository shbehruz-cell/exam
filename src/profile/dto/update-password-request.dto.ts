import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class UpdatePasswordRequestDto {
  @ApiProperty({ type: Boolean })
  @IsBoolean()
  is_resolved: boolean;
}
