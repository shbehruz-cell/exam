import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsString,
    IsNotEmpty,
    IsOptional,
    MaxLength,
} from 'class-validator';

export class CreateRoleDto {
    @ApiProperty({ maxLength: 128 })
    @IsString()
    @IsNotEmpty()
    @MaxLength(128)
    title: string;

    @ApiPropertyOptional({ type: String, nullable: true })
    @IsOptional()
    @IsString()
    description?: string | null;
}