import {Injectable,CanActivate,ExecutionContext,UnauthorizedException,} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { UsuariosService } from '../../usuarios/usuarios.service';

@Injectable()
export class JwtGuard implements CanActivate {

  constructor(
    private readonly jwtService: JwtService,
    private readonly usuariosService: UsuariosService,
  ) {}

  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean> {

    const request = context
      .switchToHttp()
      .getRequest<Request & { usuarioId: string }>();

    const [tipo, token] =
      request.headers.authorization?.split(' ') ?? [];

    if (tipo !== 'Bearer' || !token) {
      throw new UnauthorizedException(
        'Token não informado',
      );
    }

    let payload: { sub: string };

    try {
      payload = await this.jwtService.verifyAsync(token, {
        algorithms: ['HS256'],
      });
    } catch {
      throw new UnauthorizedException(
        'Token inválido ou expirado',
      );
    }

    if (
      typeof payload?.sub !== 'string' ||
      !/^[a-fA-F0-9]{24}$/.test(payload.sub)
    ) {
      throw new UnauthorizedException(
        'Usuário inválido',
      );
    }

    const usuario =
      await this.usuariosService.buscarPorId(
        payload.sub,
      );

    if (!usuario || !usuario.ativo) {
      throw new UnauthorizedException(
        'Usuário inexistente ou inativo',
      );
    }

    request.usuarioId = String(usuario._id);

    return true;
  }
}