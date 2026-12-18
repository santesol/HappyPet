import {Injectable,BadRequestException,NotFoundException,} from '@nestjs/common';
import {InjectModel,InjectConnection,} from '@nestjs/mongoose';
import { Model, Connection } from 'mongoose';
import {Pedido,ItemPedido,} from './schemas/pedido.schema';
import { Produto } from '../produtos/schemas/produto.schema';
import { CreatePedidoDto } from './dto/create-pedido.dto';

@Injectable()
export class PedidosService {

  constructor(
    @InjectModel(Pedido.name)
    private readonly pedidoModel: Model<Pedido>,

    @InjectModel(Produto.name)
    private readonly produtoModel: Model<Produto>,

    @InjectConnection()
    private readonly connection: Connection,
  ) {}

  // CREATE - Realizar pedido
  async create(
    usuarioId: string,
    dados: CreatePedidoDto,
  ) {

    const ids = dados.itens.map(
      item => item.produtoId,
    );

    if (new Set(ids).size !== ids.length) {
      throw new BadRequestException(
        'Existem produtos repetidos no pedido',
      );
    }

    return this.connection.transaction(
      async (session) => {

        const itens: ItemPedido[] = [];

        let totalCentavos = 0;

        for (const item of dados.itens) {

          if (
            !Number.isSafeInteger(item.quantidade) ||
            item.quantidade <= 0
          ) {
            throw new BadRequestException(
              'Quantidade inválida',
            );
          }

          const produto = await this.produtoModel
            .findOneAndUpdate(
              {
                _id: item.produtoId,
                ativo: true,
                estoque: {
                  $gte: item.quantidade,
                },
              },
              {
                $inc: {
                  estoque: -item.quantidade,
                },
              },
              {
                returnDocument: 'after',
                session,
              },
            )
            .exec();

          if (!produto) {

            const existente = await this.produtoModel
              .findById(item.produtoId)
              .session(session)
              .exec();

            if (!existente || !existente.ativo) {
              throw new NotFoundException(
                `Produto ${item.produtoId} não encontrado`,
              );
            }

            throw new BadRequestException(
              `Estoque insuficiente: ${existente.nome}`,
            );
          }

          const precoCentavos =
            Math.round(produto.preco * 100);

          const subtotalCentavos =
            precoCentavos * item.quantidade;

          if (
            precoCentavos < 0 ||
            !Number.isSafeInteger(subtotalCentavos) ||
            !Number.isSafeInteger(
              totalCentavos + subtotalCentavos,
            )
          ) {
            throw new BadRequestException(
              'Valor do pedido inválido',
            );
          }

          totalCentavos += subtotalCentavos;

          itens.push({
            produtoId: produto._id,
            nome: produto.nome,
            quantidade: item.quantidade,
            precoUnitario: precoCentavos / 100,
            subtotal: subtotalCentavos / 100,
          });
        }

        const pedido = new this.pedidoModel({
          usuarioId,
          itens,
          total: totalCentavos / 100,
          status: 'Confirmado',
        });

        const salvo = await pedido.save({
          session,
        });

        return {
          mensagem: 'Pedido realizado com sucesso',
          pedido: salvo,
        };
      },
    );
  }

  // READ - Listar pedidos do usuário
  async findAll(usuarioId: string) {

    return this.pedidoModel
      .find({ usuarioId })
      .sort({ createdAt: -1 })
      .exec();
  }

  // READ - Buscar pedido pelo ID
  async findOne(
    id: string,
    usuarioId: string,
  ) {

    if (!/^[a-fA-F0-9]{24}$/.test(id)) {
      throw new BadRequestException(
        'ID do pedido inválido',
      );
    }

    const pedido = await this.pedidoModel
      .findOne({
        _id: id,
        usuarioId,
      })
      .exec();

    if (!pedido) {
      throw new NotFoundException(
        'Pedido não encontrado',
      );
    }

    return pedido;
  }
}