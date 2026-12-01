
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsString,
    IsNotEmpty,
    IsOptional,
    IsEnum,
    IsDateString,
    MinLength,
    MaxLength,
    Matches,
} from 'class-validator';
import { Gender } from '../../generated/prisma/enums';

export class CreateUserDto {
    @ApiProperty({ maxLength: 64 })
    @IsString()
    @IsNotEmpty()
    @MaxLength(64)
    username: string;

    @ApiProperty({ maxLength: 32 })
    @IsString()
    @IsNotEmpty()
    @MaxLength(32)
    first_name: string;

    @ApiProperty({ maxLength: 32 })
    @IsString()
    @IsNotEmpty()
    @MaxLength(32)
    last_name: string;

    @ApiPropertyOptional({ type: String, nullable: true, maxLength: 256 })
    @IsOptional()
    @IsString()
    @MaxLength(256)
    profile_image?: string | null;

    @ApiProperty({ enum: Gender })
    @IsEnum(Gender)
    gender: Gender;

    @ApiProperty({ type: String, format: 'date' })
    @IsDateString({ strict: true })
    @Matches(/^\d{4}-\d{2}-\d{2}$/)
    birth_date: string;

    @ApiProperty({ minLength: 8, maxLength: 72, writeOnly: true })
    @IsString()
    @MinLength(8)
    @MaxLength(72)
    password: string;

    @ApiProperty({ maxLength: 32 })
    @IsString()
    @IsNotEmpty()
    @MaxLength(32)
    phone_number: string;
}
