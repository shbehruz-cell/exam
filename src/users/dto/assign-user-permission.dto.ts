import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsBoolean, Min, Max } from 'class-validator';

export class AssignUserPermissionDto {
  @ApiProperty({ type: 'integer', minimum: 1, maximum: 2147483647 })
  @IsInt()
  @Min(1)
  @Max(2147483647)
  permission_id: number;

  @ApiProperty()
  @IsBoolean()
  is_allowed: boolean;
}
