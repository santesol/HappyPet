import {IsString,IsNotEmpty,IsEmail,MinLength,MaxLength,} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUsuarioDto {

  @ApiProperty({ example: 'Alexandre' })
  @IsString()
  @IsNotEmpty()
  nome!: string;

  @ApiProperty({ example: 'cliente@exemplo.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({
    example: 'HappyPet@12345',
    minLength: 12,
    writeOnly: true,
  })
  @IsString()
  @MinLength(12)
  @MaxLength(72)
  senha!: string;
}