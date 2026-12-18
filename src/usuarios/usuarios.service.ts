import {Injectable,ConflictException,BadRequestException,} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { Usuario } from './schemas/usuario.schema';
import { CreateUsuarioDto } from './dto/create-usuario.dto';

@Injectable()
export class UsuariosService {

  constructor(
    @InjectModel(Usuario.name)
    private readonly usuarioModel: Model<Usuario>,
  ) {}

  async create(dados: CreateUsuarioDto) {

    const email = dados.email.trim().toLowerCase();

    if (Buffer.byteLength(dados.senha, 'utf8') > 72) {
      throw new BadRequestException(
        'Senha muito longa',
      );
    }

    const existente = await this.usuarioModel
      .findOne({ email })
      .exec();

    if (existente) {
      throw new ConflictException(
        'Email já cadastrado',
      );
    }

    const senhaHash = await bcrypt.hash(
      dados.senha,
      12,
    );

    try {
      const usuario = await this.usuarioModel.create({
        nome: dados.nome,
        email,
        senha: senhaHash,
        perfil: 'cliente',
        ativo: true,
      });

      return {
        mensagem: 'Usuário cadastrado com sucesso',
        usuario: {
          _id: usuario._id,
          nome: usuario.nome,
          email: usuario.email,
          perfil: usuario.perfil,
          ativo: usuario.ativo,
        },
      };

    } catch (erro) {

      if (
        typeof erro === 'object' &&
        erro !== null &&
        'code' in erro &&
        erro.code === 11000
      ) {
        throw new ConflictException(
          'Email já cadastrado',
        );
      }

      throw erro;
    }
  }

  async buscarPorEmail(email: string) {
    return this.usuarioModel
    .findOne({
      email: email.trim().toLowerCase(),
    })
    .select('+senha')
    .exec();
  };

 async buscarPorId(id: string) {
  return this.usuarioModel
    .findById(id)
    .exec();
}
}

