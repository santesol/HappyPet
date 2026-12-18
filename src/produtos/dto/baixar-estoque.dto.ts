import {IsInt, Min} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class BaixarEstoqueDto {
    @ApiProperty({
        example: 2,
        minimum: 1,
        description: 'Quantidade retirada do estoque'
    })
    @IsInt()
    @Min(1)
    quantidade!: number;
}