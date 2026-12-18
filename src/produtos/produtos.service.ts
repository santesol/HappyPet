import {Injectable,NotFoundException,BadRequestException,} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Produto } from './schemas/produto.schema';
import { CreateProdutoDto } from './dto/create-produto.dto';
import { UpdateProdutoDto } from './dto/update-produto.dto';

@Injectable()
export class ProdutosService {

  constructor(
    @InjectModel(Produto.name)
    private readonly produtoModel: Model<Produto>,
  ) {}

  // VALIDAR ID
  private validarId(id: string) {
    if (
      !/^[1-9]\d*$/.test(id) ||
      !Number.isSafeInteger(Number(id))
    ) {
      throw new BadRequestException('ID inválido');
    }
  }

  // CREATE - Cadastrar produto
  async create(dados: CreateProdutoDto) {

    const contador = await this.produtoModel.db.db!
      .collection<{ _id: string; seq: number }>('contadores')
      .findOneAndUpdate(
        { _id: 'produtos' },
        { $inc: { seq: 1 } },
        {
          upsert: true,
          returnDocument: 'after',
          includeResultMetadata: false,
        },
      );

    if (!contador) {
      throw new Error('Erro ao gerar ID');
    }

    return await this.produtoModel.create({
      ...dados,
      _id: contador.seq,
    });
  }

  // READ - Listar produtos ativos
  async findAll() {
    return await this.produtoModel
      .find({ ativo: true })
      .exec();
  }

  // READ - Buscar produto pelo ID
  async findOne(id: string) {

    this.validarId(id);

    const produto = await this.produtoModel
      .findById(id)
      .exec();

    if (!produto || !produto.ativo) {
      throw new NotFoundException(
        'Produto não encontrado',
      );
    }

    return produto;
  }

  // UPDATE - Atualizar produto
  async update(id: string, dados: UpdateProdutoDto) {

    this.validarId(id);

    const produto = await this.produtoModel
      .findByIdAndUpdate(
        id,
        { $set: dados },
        {
          returnDocument: 'after',
          runValidators: true,
        },
      )
      .exec();

    if (!produto) {
      throw new NotFoundException(
        'Produto não encontrado',
      );
    }

    return produto;
  }

  // DELETE - Exclusão lógica
  async remove(id: string) {

    this.validarId(id);

    const produto = await this.produtoModel
      .findOneAndUpdate(
        {
          _id: Number(id),
          ativo: true,
        },
        {
          $set: { ativo: false },
        },
        {
          returnDocument: 'after',
          runValidators: true,
        },
      )
      .exec();

    if (!produto) {
      throw new NotFoundException(
        'Produto não encontrado ou já desativado',
      );
    }

    return {
      mensagem: 'Produto excluído com sucesso',
    };
  }

  // REGRA DE NEGÓCIO - Controle de estoque
  async baixarEstoque(id: string, quantidade: number) {

    this.validarId(id);

    if (
      !Number.isSafeInteger(quantidade) ||
      quantidade <= 0
    ) {
      throw new BadRequestException(
        'Quantidade inválida',
      );
    }

    const produto = await this.produtoModel
      .findOneAndUpdate(
        {
          _id: Number(id),
          ativo: true,
          estoque: { $gte: quantidade },
        },
        {
          $inc: { estoque: -quantidade },
        },
        {
          returnDocument: 'after',
          runValidators: true,
        },
      )
      .exec();

    if (!produto) {

      const existente = await this.produtoModel
        .findById(id)
        .exec();

      if (!existente) {
        throw new NotFoundException(
          'Produto não encontrado',
        );
      }

      if (!existente.ativo) {
        throw new BadRequestException(
          'Produto inativo',
        );
      }

      throw new BadRequestException(
        'Estoque insuficiente',
      );
    }

    return {
      mensagem: 'Estoque atualizado com sucesso',
      produto,
    };
  }
}