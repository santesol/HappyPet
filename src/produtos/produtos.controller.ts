import {Controller,Get,Post,Patch,Delete,Body,Param,UseGuards,} from '@nestjs/common';
import {ApiTags,ApiOperation,ApiParam,ApiResponse,ApiBearerAuth,} from '@nestjs/swagger';
import { ProdutosService } from './produtos.service';
import { CreateProdutoDto } from './dto/create-produto.dto';
import { UpdateProdutoDto } from './dto/update-produto.dto';
import { BaixarEstoqueDto } from './dto/baixar-estoque.dto';
import { AdminGuard } from '../auth/guards/admin.guard';

@ApiTags('Produtos')
@Controller('produtos')
export class ProdutosController {

  constructor(
    private readonly produtosService: ProdutosService,
  ) {}

  // CADASTRAR PRODUTO - ADMIN
  @Post()
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cadastrar um produto' })
  @ApiResponse({ status: 201, description: 'Produto cadastrado' })
  @ApiResponse({ status: 400, description: 'Dados inválidos' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({ status: 403, description: 'Acesso negado' })
  create(@Body() dados: CreateProdutoDto) {
    return this.produtosService.create(dados);
  }

  // LISTAR PRODUTOS - PÚBLICO
  @Get()
  @ApiOperation({ summary: 'Listar produtos ativos' })
  @ApiResponse({ status: 200, description: 'Lista de produtos' })
  findAll() {
    return this.produtosService.findAll();
  }

  // BUSCAR PRODUTO - PÚBLICO
  @Get(':id')
  @ApiOperation({ summary: 'Buscar produto pelo ID' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiResponse({ status: 200, description: 'Produto encontrado' })
  @ApiResponse({ status: 400, description: 'ID inválido' })
  @ApiResponse({ status: 404, description: 'Produto não encontrado' })
  findOne(@Param('id') id: string) {
    return this.produtosService.findOne(id);
  }

  // ATUALIZAR PRODUTO - ADMIN
  @Patch(':id')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualizar um produto' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiResponse({ status: 200, description: 'Produto atualizado' })
  @ApiResponse({ status: 400, description: 'Dados inválidos' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({ status: 403, description: 'Acesso negado' })
  @ApiResponse({ status: 404, description: 'Produto não encontrado' })
  update(
    @Param('id') id: string,
    @Body() dados: UpdateProdutoDto,
  ) {
    return this.produtosService.update(id, dados);
  }

  // BAIXAR ESTOQUE - ADMIN
  @Patch(':id/estoque/baixar')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Realizar baixa no estoque' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiResponse({ status: 200, description: 'Estoque atualizado' })
  @ApiResponse({ status: 400, description: 'Estoque insuficiente ou dados inválidos' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({ status: 403, description: 'Acesso negado' })
  @ApiResponse({ status: 404, description: 'Produto não encontrado' })
  baixarEstoque(
    @Param('id') id: string,
    @Body() dados: BaixarEstoqueDto,
  ) {
    return this.produtosService.baixarEstoque(
      id,
      dados.quantidade,
    );
  }

  // SOFT DELETE - ADMIN
  @Delete(':id')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Desativar um produto' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiResponse({ status: 200, description: 'Produto desativado' })
  @ApiResponse({ status: 400, description: 'ID inválido' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({ status: 403, description: 'Acesso negado' })
  @ApiResponse({ status: 404, description: 'Produto não encontrado' })
  remove(@Param('id') id: string) {
    return this.produtosService.remove(id);
  }
}