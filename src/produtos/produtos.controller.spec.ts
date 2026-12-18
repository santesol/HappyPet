import { Test, TestingModule } from '@nestjs/testing';
import { ProdutosController } from './produtos.controller';
import { ProdutosService } from './produtos.service';
import { AdminGuard } from '../auth/guards/admin.guard';

describe('ProdutosController', () => {
  let controller: ProdutosController;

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

  const serviceMock = {
    baixarEstoque: jest.fn(),
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule =
      await Test.createTestingModule({
        controllers: [ProdutosController],
        providers: [
          {
            provide: ProdutosService,
            useValue: serviceMock,
          },
        ],
      })
      .overrideGuard(AdminGuard)
      .useValue({canActivate: () => true})
      .compile();

    controller = module.get<ProdutosController>(
      ProdutosController,
    );
  });

  it('deve criar o controller', () => {
    expect(controller).toBeDefined();
  });

  it('deve cadastrar um produto', async () => {
    serviceMock.create.mockResolvedValue(produtoMock);

    expect(
      await controller.create(dados),
    ).toEqual(produtoMock);

    expect(serviceMock.create)
      .toHaveBeenCalledWith(dados);
  });

  it('deve listar todos os produtos', async () => {
    serviceMock.findAll.mockResolvedValue([
      produtoMock,
    ]);

    expect(
      await controller.findAll(),
    ).toEqual([produtoMock]);

    expect(serviceMock.findAll)
      .toHaveBeenCalled();
  });

  it('deve buscar um produto pelo ID', async () => {
    serviceMock.findOne.mockResolvedValue(
      produtoMock,
    );

    expect(
      await controller.findOne('1'),
    ).toEqual(produtoMock);

    expect(serviceMock.findOne)
      .toHaveBeenCalledWith('1');
  });

  it('deve atualizar um produto', async () => {
    const atualizado = {
      ...produtoMock,
      preco: 49.90,
    };

    serviceMock.update.mockResolvedValue(
      atualizado,
    );

    expect(
      await controller.update('1', {
        preco: 49.90,
      }),
    ).toEqual(atualizado);

    expect(serviceMock.update)
      .toHaveBeenCalledWith('1', {
        preco: 49.90,
      });
  });

  it('deve excluir um produto', async () => {
    serviceMock.remove.mockResolvedValue({
      mensagem: 'Produto excluído com sucesso',
    });

    expect(
      await controller.remove('1'),
    ).toEqual({
      mensagem: 'Produto excluído com sucesso',
    });

    expect(serviceMock.remove)
      .toHaveBeenCalledWith('1');
  });

  it('deve realizar a baixa no estoque', async () => {
  const resultadoMock = {
    mensagem: 'Estoque atualizado com sucesso',
    produto: {
      ...produtoMock,
      estoque: 28,
    },
  };

  serviceMock.baixarEstoque.mockResolvedValue(
    resultadoMock,
  );

  const resultado = await controller.baixarEstoque(
    '1',
    { quantidade: 2 },
  );

  expect(resultado).toEqual(resultadoMock);

  expect(serviceMock.baixarEstoque)
    .toHaveBeenCalledWith('1', 2);
});
});