import {
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { UsuariosService } from './usuarios.service';
import { Usuario } from './schemas/usuario.schema';

describe('UsuariosService', () => {
  let service: UsuariosService;

  const dados = {
    nome: 'Cliente Teste',
    email: 'cliente@teste.com',
    senha: 'HappyPet@2026',
  };

  const exec = jest.fn();
  const select = jest.fn();

  const modelMock = {
    findOne: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
  };

  beforeEach(() => {
    jest.resetAllMocks();

    select.mockReturnValue({ exec });

    modelMock.findOne.mockReturnValue({
      exec,
      select,
    });

    modelMock.findById.mockReturnValue({
      exec,
    });

    service = new UsuariosService(
      modelMock as unknown as Model<Usuario>,
    );
  });

  it('deve criar o service', () => {
    expect(service).toBeDefined();
  });

  it('deve cadastrar usuário com senha protegida', async () => {
    exec.mockResolvedValue(null);

    modelMock.create.mockImplementation(
      async (usuario) => ({
        _id: '1',
        ...usuario,
      }),
    );

    const resultado = await service.create(dados);

    expect(resultado.usuario.nome).toBe(dados.nome);
    expect(resultado.usuario.perfil).toBe('cliente');

    expect(resultado.usuario).not.toHaveProperty('senha');

    const usuarioSalvo =
      modelMock.create.mock.calls[0][0];

    expect(usuarioSalvo.senha).not.toBe(dados.senha);

    expect(
      await bcrypt.compare(
        dados.senha,
        usuarioSalvo.senha,
      ),
    ).toBe(true);
  });

  it('deve bloquear email duplicado', async () => {
    exec.mockResolvedValue(dados);

    await expect(
      service.create(dados),
    ).rejects.toThrow(ConflictException);

    expect(modelMock.create).not.toHaveBeenCalled();
  });

  it('deve bloquear senha muito longa', async () => {
    await expect(
      service.create({
        ...dados,
        senha: 'a'.repeat(73),
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('deve buscar usuário pelo email', async () => {
    exec.mockResolvedValue(dados);

    const resultado =
      await service.buscarPorEmail(dados.email);

    expect(resultado).toEqual(dados);

    expect(modelMock.findOne).toHaveBeenCalledWith({
      email: dados.email,
    });

    expect(select).toHaveBeenCalledWith('+senha');
  });

  it('deve buscar usuário pelo ID', async () => {
    exec.mockResolvedValue(dados);

    const resultado = await service.buscarPorId('1');

    expect(resultado).toEqual(dados);

    expect(modelMock.findById)
      .toHaveBeenCalledWith('1');
  });
});