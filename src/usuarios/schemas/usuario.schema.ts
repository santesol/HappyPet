import {Prop,Schema,SchemaFactory,} from '@nestjs/mongoose';

@Schema({collection: 'usuarios',timestamps: true,versionKey: false,})

export class Usuario {

  @Prop({ required: true, trim: true })
  nome!: string;

  @Prop({
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  })
  email!: string;

  @Prop({ required: true, select: false })
  senha!: string;

  @Prop({
    enum: ['cliente', 'admin'],
    default: 'cliente',
  })
  perfil!: string;

  @Prop({ default: true })
  ativo!: boolean;
}

export const UsuarioSchema =
  SchemaFactory.createForClass(Usuario);