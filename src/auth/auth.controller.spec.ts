import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;

  const serviceMock = {
    login: jest.fn(),
  };

  beforeEach(() => {
    jest.resetAllMocks();

    controller = new AuthController(
      serviceMock as unknown as AuthService,
    );
  });

  it('deve criar o controller', () => {
    expect(controller).toBeDefined();
  });

  it('deve realizar login', async () => {
    const dados = {
      email: 'cliente@teste.com',
      senha: 'HappyPet@2026',
    };

    const resultadoMock = {
      mensagem: 'Login realizado com sucesso',
      access_token: 'token-jwt-simulado',
      usuario: {
        _id: '1',
        nome: 'Cliente Teste',
        email: dados.email,
        perfil: 'cliente',
      },
    };

    serviceMock.login.mockResolvedValue(
      resultadoMock,
    );

    const resultado = await controller.login(dados);

    expect(resultado).toEqual(resultadoMock);

    expect(serviceMock.login)
      .toHaveBeenCalledWith(dados);
  });
});