import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt'
import { UsuariosService } from '../usuarios/usuarios.service';
import { LoginDto } from './dto/login.dto';
import { access } from 'fs';

@Injectable()
export class AuthService {

    constructor(
        private readonly usuariosService: UsuariosService,
        private readonly jwtService: JwtService,
    ) {}

    async login(dados: LoginDto) {
        const usuario = await this.usuariosService.buscarPorEmail(
            dados.email,
        );

        if(
            !usuario ||
            !usuario.ativo ||
            Buffer.byteLength(dados.senha, 'utf8') > 72 
        ){
            throw new UnauthorizedException(
                'Email ou senha inválidos',
            );

        }

        const senhaCorreta =await bcrypt.compare(
            dados.senha,
            usuario.senha,
        );

        if (!senhaCorreta) {
            throw new UnauthorizedException(
                'Email ou senha inválidos',
            );
        }

        const payload ={
            sub: String(usuario._id),
            email: usuario.email,
            perfil: usuario.perfil,
        };

        const token = await this.jwtService.signAsync(
            payload,

        );

        return{
            mensagem: 'Login realizado com sucesso',

            access_token: token,

            usuario:{
                _id: usuario._id,
                nome: usuario.nome,
                email: usuario.email,
                perfil: usuario.perfil,
            },
        };
    }
}
