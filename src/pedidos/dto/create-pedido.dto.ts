import {IsInt,Min,Max,IsArray,IsObject,ArrayMinSize,ArrayMaxSize,ValidateNested,} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class ItemPedidoDto {

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  @Max(Number.MAX_SAFE_INTEGER)
  produtoId!: number;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  @Max(1000)
  quantidade!: number;
}

export class CreatePedidoDto {

  @ApiProperty({
    type: [ItemPedidoDto],
    example: [{ produtoId: 1, quantidade: 2 },{ produtoId: 4, quantidade: 1 },],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => ItemPedidoDto)
  itens!: ItemPedidoDto[];
}