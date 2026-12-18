import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({
  collection: 'produtos',
  timestamps: true,
  versionKey: false,
})
export class Produto {

   @Prop({ type: Number, required: true })
  _id!: number;

  @Prop({ required: true })
  nome!: string;

  @Prop({ required: true })
  descricao!: string;

  @Prop({ required: true, min: 0 })
  preco!: number;

  @Prop({ required: true })
  imagem!: string;

  @Prop({ required: true })
  categoria!: string;

  @Prop({ required: true, min: 0 })
  estoque!: number;

  @Prop({ default: true })
  ativo!: boolean;
}

export const ProdutoSchema =
  SchemaFactory.createForClass(Produto);