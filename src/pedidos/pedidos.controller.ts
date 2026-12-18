import {Controller,Get,Post,Body,Param,Req,UseGuards,} from '@nestjs/common';
import {ApiTags,ApiOperation,ApiResponse,ApiBearerAuth,ApiParam,} from '@nestjs/swagger';
import type { Request } from 'express';
import { PedidosService } from './pedidos.service';
import { CreatePedidoDto } from './dto/create-pedido.dto';
import { JwtGuard } from '../auth/guards/jwt.guard';

type PedidoRequest = Request & {
  usuarioId: string;
};

@ApiTags('Pedidos')
@ApiBearerAuth()
@UseGuards(JwtGuard)
@Controller('pedidos')
export class PedidosController {

  constructor(
    private readonly pedidosService: PedidosService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Realizar um pedido',
  })
  @ApiResponse({ status: 201, description: 'Pedido realizado' })
  @ApiResponse({ status: 400, description: 'Dados inválidos ou estoque insuficiente' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({ status: 404, description: 'Produto não encontrado' })
  create(
    @Req() req: PedidoRequest,
    @Body() dados: CreatePedidoDto,
  ) {
    return this.pedidosService.create(
      req.usuarioId,
      dados,
    );
  }

  @Get()
  @ApiOperation({
    summary: 'Listar meus pedidos',
  })
  @ApiResponse({ status: 200, description: 'Lista de pedidos' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  findAll(@Req() req: PedidoRequest) {

    return this.pedidosService.findAll(
      req.usuarioId,
    );
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Consultar um pedido',
  })
  @ApiParam({ name: 'id' })
  @ApiResponse({ status: 200, description: 'Pedido encontrado' })
  @ApiResponse({ status: 400, description: 'ID inválido' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({ status: 404, description: 'Pedido não encontrado' })
  findOne(
    @Param('id') id: string,
    @Req() req: PedidoRequest,
  ) {

    return this.pedidosService.findOne(
      id,
      req.usuarioId,
    );
  }
}