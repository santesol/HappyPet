import {Prop,Schema,SchemaFactory,} from '@nestjs/mongoose';

@Schema({ _id: false })
export class ItemPedido {

  @Prop({ type: Number, required: true })
  produtoId!: number;

  @Prop({ required: true })
  nome!: string;

  @Prop({ required: true, min: 1 })
  quantidade!: number;

  @Prop({ required: true, min: 0 })
  precoUnitario!: number;

  @Prop({ required: true, min: 0 })
  subtotal!: number;
}

export const ItemPedidoSchema =
  SchemaFactory.createForClass(ItemPedido);

@Schema({
  collection: 'pedidos',
  timestamps: true,
  versionKey: false,
})
export class Pedido {

  @Prop({ required: true, index: true })
  usuarioId!: string;

  @Prop({
    type: [ItemPedidoSchema],
    required: true,
  })
  itens!: ItemPedido[];

  @Prop({ required: true, min: 0 })
  total!: number;

  @Prop({
    enum: ['Confirmado', 'Enviado', 'Entregue'],
    default: 'Confirmado',
  })
  status!: string;
}

export const PedidoSchema =
  SchemaFactory.createForClass(Pedido);