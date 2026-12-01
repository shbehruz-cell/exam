import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsBoolean, Min } from 'class-validator';

export class AssignUserPermissionDto {
    @ApiProperty()
    @IsInt()
    @Min(1)
    permission_id: number;

    @ApiProperty()
    @IsBoolean()
    is_allowed: boolean;
}