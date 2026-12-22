import { Test, TestingModule } from '@nestjs/testing';
import { PedidosController } from './pedidos.controller';
import { PedidosService } from './pedidos.service';
import { JwtGuard } from '../auth/guards/jwt.guard';

describe('PedidosController', () => {
  let controller: PedidosController;
  let removerPedido: jest.Mock;

  beforeEach(async () => {
    const pedidosServiceMock = {
      create: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
      remove: jest.fn(),
    };
    removerPedido = pedidosServiceMock.remove;

    const module: TestingModule = await Test.createTestingModule({
      controllers: [PedidosController],
      providers: [
        {
          provide: PedidosService,
          useValue: pedidosServiceMock,
        },
      ],
    })
      .overrideGuard(JwtGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<PedidosController>(PedidosController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('deve cancelar um pedido do usuário autenticado', async () => {
    const resultado = {
      mensagem: 'Pedido cancelado e removido com sucesso',
      pedidoId: '507f1f77bcf86cd799439011',
    };
    removerPedido.mockResolvedValue(resultado);

    await expect(
      controller.remove(resultado.pedidoId, { usuarioId: 'usuario-1' } as never),
    ).resolves.toEqual(resultado);
    expect(removerPedido).toHaveBeenCalledWith(
      resultado.pedidoId,
      'usuario-1',
    );
  });
});
