import { Test, TestingModule } from '@nestjs/testing';
import { PedidosService } from './pedidos.service';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { Pedido } from './schemas/pedido.schema';
import { Produto } from '../produtos/schemas/produto.schema';
import { BadRequestException } from '@nestjs/common';

describe('PedidosService', () => {
  let service: PedidosService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PedidosService,
        { provide: getModelToken(Pedido.name), useValue: {} },
        { provide: getModelToken(Produto.name), useValue: {} },
        { provide: getConnectionToken(), useValue: {} },
      ],
    }).compile();

    service = module.get<PedidosService>(PedidosService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('deve rejeitar ID de pedido inválido', async () => {
    await expect(service.remove('id-invalido', 'usuario-1')).rejects.toThrow(
      BadRequestException,
    );
  });
});
