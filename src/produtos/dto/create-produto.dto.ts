import {IsString,IsNotEmpty,IsNumber,IsInt,IsBoolean,ValidateIf,Min,} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProdutoDto {

  @ApiProperty({example: 'Ração 15kg'})
  @IsString()
  @IsNotEmpty()
  nome!: string;

  @ApiProperty({ example: 'Ração para cães adultos' })
  @IsString()
  @IsNotEmpty()
  descricao!: string;

 @ApiProperty({ example: 129.90, minimum: 0 })
  @IsNumber()
  @Min(0)
  preco!: number;

  @ApiProperty({ example: 'https://exemplo.com/racao.jpg' })
  @IsString()
  @IsNotEmpty()
  imagem!: string;

  @ApiProperty({ example: 'Alimentação' })
  @IsString()
  @IsNotEmpty()
  categoria!: string;

  @ApiProperty({ example: 30, minimum: 0, type: 'integer' })
  @IsInt()
  @Min(0)
  estoque!: number;

  @ApiPropertyOptional({ example: true, default: true })
  @ValidateIf((obj, valor) => valor !== undefined)
  @IsBoolean()
  ativo?: boolean;
}