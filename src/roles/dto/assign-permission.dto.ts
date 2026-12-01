
import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class AssignPermissionDto {
    @ApiProperty()
    @IsInt()
    @Min(1)
    permission_id: number;
}
