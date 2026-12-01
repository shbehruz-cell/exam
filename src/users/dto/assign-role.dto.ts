import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class AssignRoleDto {
    @ApiProperty()
    @IsInt()
    @Min(1)
    role_id: number;
}