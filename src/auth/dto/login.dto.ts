
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class LoginDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    @MaxLength(64)
    username: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    @MaxLength(72)
    password: string;
}
