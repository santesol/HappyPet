import {IsEmail,IsString,IsNotEmpty,MaxLength,} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {

  @ApiProperty({
    example: 'cliente@exemplo.com',
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    example: 'HappyPet@12345',
    writeOnly: true,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(72)
  senha!: string;
}