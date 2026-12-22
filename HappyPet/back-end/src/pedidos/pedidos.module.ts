import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Pedido, PedidoSchema } from './schemas/pedido.schema';
import { PedidosService } from './pedidos.service';
import { Produto, ProdutoSchema } from '../produtos/schemas/produto.schema';
import { PedidosController } from './pedidos.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      {name: Pedido.name,schema: PedidoSchema,},
      {name: Produto.name,schema: ProdutoSchema,},
    ]),

    AuthModule,
  ],

  controllers: [PedidosController],
  providers: [PedidosService],
})
export class PedidosModule {}
