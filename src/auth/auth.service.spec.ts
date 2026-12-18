import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { AuthService } from './auth.service';
import { UsuariosService } from '../usuarios/usuarios.service';

describe('AuthService', () => {
  let service: AuthService;
  let senhaHash: string;

  const dados = {
    email: 'cliente@teste.com',
    senha: 'HappyPet@2026',
  };

  const usuariosMock = {
    buscarPorEmail: jest.fn(),
  };

  const jwtMock = {
    signAsync: jest.fn(),
  };

  beforeAll(async () => {
    senhaHash = await bcrypt.hash(dados.senha, 4);
  });

  beforeEach(() => {
    jest.resetAllMocks();

    usuariosMock.buscarPorEmail.mockResolvedValue({
      _id: '507f1f77bcf86cd799439011',
      nome: 'Cliente Teste',
      email: dados.email,
      senha: senhaHash,
      perfil: 'cliente',
      ativo: true,
    });

    jwtMock.signAsync.mockResolvedValue(
      'token-jwt-simulado',
    );

    service = new AuthService(
      usuariosMock as unknown as UsuariosService,
      jwtMock as unknown as JwtService,
    );
  });

  it('deve criar o service', () => {
    expect(service).toBeDefined();
  });

  it('deve realizar login corretamente', async () => {
    const resultado = await service.login(dados);

    expect(resultado.access_token)
      .toBe('token-jwt-simulado');

    expect(resultado.usuario.perfil)
      .toBe('cliente');

    expect(resultado.usuario)
      .not.toHaveProperty('senha');

    expect(jwtMock.signAsync).toHaveBeenCalledWith({
      sub: '507f1f77bcf86cd799439011',
      email: dados.email,
      perfil: 'cliente',
    });
  });

  it('deve bloquear senha incorreta', async () => {
    await expect(
      service.login({
        ...dados,
        senha: 'SenhaErrada',
      }),
    ).rejects.toThrow(UnauthorizedException);

    expect(jwtMock.signAsync)
      .not.toHaveBeenCalled();
  });

  it('deve bloquear usuário inexistente', async () => {
    usuariosMock.buscarPorEmail
      .mockResolvedValue(null);

    await expect(
      service.login(dados),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('deve bloquear usuário inativo', async () => {
    usuariosMock.buscarPorEmail.mockResolvedValue({
      email: dados.email,
      senha: senhaHash,
      ativo: false,
    });

    await expect(
      service.login(dados),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('deve bloquear senha muito longa', async () => {
    await expect(
      service.login({
        ...dados,
        senha: 'a'.repeat(73),
      }),
    ).rejects.toThrow(UnauthorizedException);
  });
});