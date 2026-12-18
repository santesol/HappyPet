import { UsuariosController } from './usuarios.controller';
import { UsuariosService } from './usuarios.service';

describe('UsuariosController', () => {
  let controller: UsuariosController;

  const serviceMock = {
    create: jest.fn(),
  };

  beforeEach(() => {
    jest.resetAllMocks();

    controller = new UsuariosController(
      serviceMock as unknown as UsuariosService,
    );
  });

  it('deve criar o controller', () => {
    expect(controller).toBeDefined();
  });

  it('deve cadastrar um usuário', async () => {
    const dados = {
      nome: 'Cliente Teste',
      email: 'cliente@teste.com',
      senha: 'HappyPet@2026',
    };

    const resultadoMock = {
      mensagem: 'Usuário cadastrado com sucesso',
      usuario: {
        _id: '1',
        nome: dados.nome,
        email: dados.email,
        perfil: 'cliente',
        ativo: true,
      },
    };

    serviceMock.create.mockResolvedValue(
      resultadoMock,
    );

    const resultado = await controller.create(dados);

    expect(resultado).toEqual(resultadoMock);

    expect(serviceMock.create)
      .toHaveBeenCalledWith(dados);
  });
});