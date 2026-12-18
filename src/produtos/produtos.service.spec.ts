import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import {
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import { ProdutosService } from './produtos.service';
import { Produto } from './schemas/produto.schema';

describe('ProdutosService', () => {
  let service: ProdutosService;

  const dados = {
    nome: 'Coleira Happy',
    descricao: 'Coleira para cães',
    preco: 29.90,
    imagem: 'coleira.jpg',
    categoria: 'Acessórios',
    estoque: 30,
    ativo: true,
  };

  const produtoMock = {
    _id: 1,
    ...dados,
  };

  const exec = jest.fn();
  const contadorMock = jest.fn();

  const modelMock = {
    create: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
    findOneAndUpdate: jest.fn(),

    db: {
      db: {
        collection: jest.fn().mockReturnValue({
          findOneAndUpdate: contadorMock,
        }),
      },
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    exec.mockReset();
    contadorMock.mockReset();
    modelMock.create.mockReset();
    modelMock.find.mockReset();
    modelMock.findById.mockReset();
    modelMock.findByIdAndUpdate.mockReset();
    modelMock.findByIdAndDelete.mockReset();
    modelMock.findOneAndUpdate.mockReset();

    const module: TestingModule =
      await Test.createTestingModule({
        providers: [
          ProdutosService,
          {
            provide: getModelToken(Produto.name),
            useValue: modelMock,
          },
        ],
      }).compile();

    service = module.get<ProdutosService>(
      ProdutosService,
    );
  });

  // TESTE 1 - Inicialização
  it('deve criar o service', () => {
    expect(service).toBeDefined();
  });

  // TESTE 2 - Cadastro
  it('deve cadastrar um produto com ID numérico', async () => {
    contadorMock.mockResolvedValue({ seq: 1 });

    modelMock.create.mockResolvedValue(produtoMock);

    const resultado = await service.create(dados);

    expect(resultado).toEqual(produtoMock);

    expect(modelMock.create).toHaveBeenCalledWith({
      ...dados,
      _id: 1,
    });
  });

  // TESTE 3 - Listagem
  it('deve listar somente os produtos ativos', async () => {
    exec.mockResolvedValue([produtoMock]);

    modelMock.find.mockReturnValue({ exec });

    const resultado = await service.findAll();

    expect(resultado).toEqual([produtoMock]);

    expect(modelMock.find).toHaveBeenCalledWith({
      ativo: true,
    });
  });

  // TESTE 4 - Busca por ID
  it('deve buscar um produto pelo ID', async () => {
    exec.mockResolvedValue(produtoMock);

    modelMock.findById.mockReturnValue({ exec });

    const resultado = await service.findOne('1');

    expect(resultado).toEqual(produtoMock);

    expect(modelMock.findById)
      .toHaveBeenCalledWith('1');
  });

  // TESTE 5 - Produto inexistente
  it('deve retornar erro para produto inexistente', async () => {
    exec.mockResolvedValue(null);

    modelMock.findById.mockReturnValue({ exec });

    await expect(
      service.findOne('999'),
    ).rejects.toThrow(NotFoundException);
  });

  // TESTE 6 - ID inválido
  it('deve bloquear um ID inválido', async () => {
    await expect(
      service.findOne('abc'),
    ).rejects.toThrow(BadRequestException);

    expect(modelMock.findById)
      .not.toHaveBeenCalled();
  });

  // TESTE 7 - Atualização
  it('deve atualizar o preço de um produto', async () => {
    const atualizado = {
      ...produtoMock,
      preco: 39.90,
    };

    exec.mockResolvedValue(atualizado);

    modelMock.findByIdAndUpdate.mockReturnValue({
      exec,
    });

    const resultado = await service.update('1', {
      preco: 39.90,
    });

    expect(resultado.preco).toBe(39.90);

    expect(modelMock.findByIdAndUpdate)
      .toHaveBeenCalledWith(
        '1',
        { $set: { preco: 39.90 } },
        {
          returnDocument: 'after',
          runValidators: true,
        },
      );
  });

  // TESTE 8 - Baixa de estoque
  it('deve realizar a baixa no estoque', async () => {
    exec.mockResolvedValue({
      ...produtoMock,
      estoque: 28,
    });

    modelMock.findOneAndUpdate.mockReturnValue({
      exec,
    });

    const resultado = await service.baixarEstoque(
      '1',
      2,
    );

    expect(resultado.produto.estoque).toBe(28);

    expect(modelMock.findOneAndUpdate)
      .toHaveBeenCalledWith(
        {
          _id: 1,
          ativo: true,
          estoque: { $gte: 2 },
        },
        {
          $inc: { estoque: -2 },
        },
        {
          returnDocument: 'after',
          runValidators: true,
        },
      );
  });

  // TESTE 9 - Estoque insuficiente
  it('deve impedir a baixa com estoque insuficiente', async () => {
    modelMock.findOneAndUpdate.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    modelMock.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(produtoMock),
    });

    await expect(
      service.baixarEstoque('1', 100),
    ).rejects.toThrow(BadRequestException);
  });

  // TESTE 10 - Exclusão lógica
  it('deve desativar um produto sem excluir do banco', async () => {
    exec.mockResolvedValue({
      ...produtoMock,
      ativo: false,
    });

    modelMock.findOneAndUpdate.mockReturnValue({
      exec,
    });

    const resultado = await service.remove('1');

    expect(resultado).toEqual({
      mensagem: 'Produto excluído com sucesso',
    });

    expect(modelMock.findOneAndUpdate)
      .toHaveBeenCalledWith(
        {
          _id: 1,
          ativo: true,
        },
        {
          $set: { ativo: false },
        },
        {
          returnDocument: 'after',
          runValidators: true,
        },
      );

    expect(modelMock.findByIdAndDelete)
      .not.toHaveBeenCalled();
  });

  // TESTE 11 - Exclusão inexistente
  it('deve impedir a exclusão de produto inexistente', async () => {
    exec.mockResolvedValue(null);

    modelMock.findOneAndUpdate.mockReturnValue({
      exec,
    });

    await expect(
      service.remove('999'),
    ).rejects.toThrow(NotFoundException);
  });

  // TESTE 12 - Produto desativado
  it('deve impedir a consulta de produto desativado', async () => {
    exec.mockResolvedValue({
      ...produtoMock,
      ativo: false,
    });

    modelMock.findById.mockReturnValue({ exec });

    await expect(
      service.findOne('1'),
    ).rejects.toThrow(NotFoundException);
  });

  // TESTE 13 - Quantidade inválida
  it('deve impedir a baixa de quantidade negativa', async () => {
    await expect(
      service.baixarEstoque('1', -5),
    ).rejects.toThrow(BadRequestException);

    expect(modelMock.findOneAndUpdate)
      .not.toHaveBeenCalled();
  });

  // TESTE 14 - Estoque de produto inativo
  it('deve impedir a baixa de produto inativo', async () => {
    modelMock.findOneAndUpdate.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    modelMock.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue({
        ...produtoMock,
        ativo: false,
      }),
    });

    await expect(
      service.baixarEstoque('1', 2),
    ).rejects.toThrow(BadRequestException);
  });
});