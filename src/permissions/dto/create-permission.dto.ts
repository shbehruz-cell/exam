import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsString,
    IsNotEmpty,
    IsOptional,
    MaxLength,
    Matches,
} from 'class-validator';

export class CreatePermissionDto {
    @ApiProperty({ maxLength: 32 })
    @IsString()
    @IsNotEmpty()
    @MaxLength(32)
    @Matches(/^[a-z][a-z0-9_-]*$/)
    resource: string;

    @ApiProperty({ maxLength: 32 })
    @IsString()
    @IsNotEmpty()
    @MaxLength(32)
    @Matches(/^[a-z][a-z0-9_-]*$/)
    action: string;

    @ApiPropertyOptional({ type: String, nullable: true })
    @IsOptional()
    @IsString()
    description?: string | null;
}