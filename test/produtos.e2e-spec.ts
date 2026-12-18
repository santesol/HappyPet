import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import type { Connection } from 'mongoose';
import { randomUUID, randomBytes } from 'node:crypto';
import request from 'supertest';

describe('Happy Pet API (e2e)', () => {
  let app: INestApplication;
  let connection: Connection;
  let tokenAdmin: string;
  let tokenCliente: string;

  const databaseOriginal = process.env.DATABASE_URL;
  const jwtOriginal = process.env.JWT_SECRET;
  const bancoTeste = 'happy_pet_test_' + randomUUID().replace(/-/g, '');

  const dados = {
    nome: 'Coleira Teste',
    descricao: 'Produto cadastrado pelo Supertest',
    preco: 29.90,
    imagem: 'coleira.jpg',
    categoria: 'Acessórios',
    estoque: 20,
    ativo: true,
  };

  const administrador = {
    nome: 'Administrador Teste',
    email: 'admin@teste.com',
    senha: 'AdminTeste@2026',
  };
  const cliente = {
    nome: 'Cliente Teste',
    email: 'cliente@teste.com',
    senha: 'ClienteTeste@2026',
  };

  beforeAll(async () => {
    process.env.DATABASE_URL = `mongodb://127.0.0.1:27017/${bancoTeste}`;
    process.env.JWT_SECRET = randomBytes(32).toString('hex');

    const { AppModule } = await import('../src/app.module.js');
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }));

    connection = app.get<Connection>(getConnectionToken());
    if (connection.name !== bancoTeste) {
      throw new Error('Banco de teste incorreto. Testes interrompidos.');
    }
    await app.init();

    await api().post('/usuarios').send(administrador).expect(201);
    const resultado = await connection.collection('usuarios').updateOne(
      { email: administrador.email },
      { $set: { perfil: 'admin' } },
    );
     expect(resultado.matchedCount).toBe(1);

    await api().post('/usuarios').send(cliente).expect(201);

    const loginAdmin = await api().post('/auth/login').send({
      email: administrador.email,
      senha: administrador.senha,
    }).expect(200);
    tokenAdmin = loginAdmin.body.access_token;
    expect(tokenAdmin).toBeTruthy();
    expect(loginAdmin.body.usuario.perfil).toBe('admin');

    const loginCliente = await api().post('/auth/login').send({
      email: cliente.email,
      senha: cliente.senha,
    }).expect(200);
    tokenCliente = loginCliente.body.access_token;
    expect(tokenCliente).toBeTruthy();
    expect(loginCliente.body.usuario.perfil).toBe('cliente');
  }, 60000);

  afterAll(async () => {
    try {
      // Nunca apagar o banco principal.
      if (connection?.name === bancoTeste) {
        await connection.dropDatabase();
      }
    } finally {
      try {
        if (app) await app.close();
      } finally {
        if (databaseOriginal === undefined) delete process.env.DATABASE_URL;
        else process.env.DATABASE_URL = databaseOriginal;
        if (jwtOriginal === undefined) delete process.env.JWT_SECRET;
        else process.env.JWT_SECRET = jwtOriginal;
      }
    }
  }, 30000);

   function api() {
    return request(app.getHttpServer());
  }

  function admin(metodo: 'post' | 'patch' | 'delete', rota: string) {
    return api()[metodo](rota).set('Authorization', `Bearer ${tokenAdmin}`);
  }

  async function cadastrarProduto() {
    const resposta = await admin('post', '/produtos').send(dados).expect(201);
    return resposta.body;
  }

   // CRUD
  it('POST - deve cadastrar produto', async () => {
    const produto = await cadastrarProduto();
    expect(produto.nome).toBe(dados.nome);
    expect(produto.preco).toBe(29.90);
    expect(typeof produto._id).toBe('number');
  });

  it('GET - deve listar produtos sem token', async () => {
    const produto = await cadastrarProduto();
    const resposta = await api().get('/produtos').expect(200);
    expect(Array.isArray(resposta.body)).toBe(true);
    expect(resposta.body).toEqual(expect.arrayContaining([
      expect.objectContaining({ _id: produto._id }),
    ]));
  });

  it('GET - deve buscar produto pelo ID', async () => {
    const produto = await cadastrarProduto();
    const resposta = await api().get(`/produtos/${produto._id}`).expect(200);
    expect(resposta.body._id).toBe(produto._id);
  });

   it('POST - deve bloquear preço negativo', async () => {
    await admin('post', '/produtos').send({ ...dados, preco: -50 }).expect(400);
  });

  it('POST - deve bloquear estoque negativo', async () => {
    await admin('post', '/produtos').send({ ...dados, estoque: -10 }).expect(400);
  });

  it('POST - deve bloquear preço em texto', async () => {
    await admin('post', '/produtos').send({ ...dados, preco: 'invalido' }).expect(400);
  });

  it('POST - deve bloquear campos desconhecidos', async () => {
    await admin('post', '/produtos').send({ ...dados, campoInvalido: 'teste' }).expect(400);
  });

  it('PATCH - deve atualizar produto', async () => {
    const produto = await cadastrarProduto();
    const resposta = await admin('patch', `/produtos/${produto._id}`)
      .send({ preco: 49.90, estoque: 50 }).expect(200);
    expect(resposta.body.preco).toBe(49.90);
    expect(resposta.body.estoque).toBe(50);
  });

  it('PATCH - deve bloquear preço negativo', async () => {
    const produto = await cadastrarProduto();
    await admin('patch', `/produtos/${produto._id}`).send({ preco: -100 }).expect(400);
  });
  it('GET - deve bloquear ID inválido', async () => {
    await api().get('/produtos/abc').expect(400);
  });

  it('GET - deve retornar produto inexistente', async () => {
    await api().get('/produtos/999999').expect(404);
  });

  // Soft Delete
  it('DELETE - deve desativar produto', async () => {
    const produto = await cadastrarProduto();
    await admin('delete', `/produtos/${produto._id}`).expect(200);
    await api().get(`/produtos/${produto._id}`).expect(404);
    const salvo = await connection.collection<{ _id: number; ativo: boolean }>('produtos')
      .findOne({ _id: produto._id });
    expect(salvo).not.toBeNull();
    expect(salvo?.ativo).toBe(false);
    const lista = await api().get('/produtos').expect(200);
    expect(lista.body.some((item: { _id: number }) => item._id === produto._id)).toBe(false);
  });

  it('PATCH - deve restaurar produto', async () => {
    const produto = await cadastrarProduto();
    await admin('delete', `/produtos/${produto._id}`).expect(200);
    await admin('patch', `/produtos/${produto._id}`).send({ ativo: true }).expect(200);
    const resposta = await api().get(`/produtos/${produto._id}`).expect(200);
    expect(resposta.body.ativo).toBe(true);
  });
// Estoque
  it('PATCH - deve diminuir estoque', async () => {
    const produto = await cadastrarProduto();
    const resposta = await admin('patch', `/produtos/${produto._id}/estoque/baixar`)
      .send({ quantidade: 2 }).expect(200);
    expect(resposta.body.produto.estoque).toBe(18);
    const consulta = await api().get(`/produtos/${produto._id}`).expect(200);
    expect(consulta.body.estoque).toBe(18);
  });

  it('PATCH - deve bloquear estoque insuficiente', async () => {
    const produto = await cadastrarProduto();
    await admin('patch', `/produtos/${produto._id}/estoque/baixar`)
      .send({ quantidade: 100 }).expect(400);
    const consulta = await api().get(`/produtos/${produto._id}`).expect(200);
    expect(consulta.body.estoque).toBe(20);
  });

  it('PATCH - deve bloquear quantidade negativa', async () => {
    const produto = await cadastrarProduto();
    await admin('patch', `/produtos/${produto._id}/estoque/baixar`)
      .send({ quantidade: -5 }).expect(400);
  });

  it('PATCH - deve bloquear quantidade zero', async () => {
    const produto = await cadastrarProduto();
    await admin('patch', `/produtos/${produto._id}/estoque/baixar`)
      .send({ quantidade: 0 }).expect(400);
  });

  it('PATCH - deve bloquear produto inexistente', async () => {
    await admin('patch', '/produtos/999999/estoque/baixar').send({ quantidade: 2 }).expect(404);
  });

  it('PATCH - deve bloquear produto inativo', async () => {
    const produto = await cadastrarProduto();
    await admin('patch', `/produtos/${produto._id}`).send({ ativo: false }).expect(200);
    await admin('patch', `/produtos/${produto._id}/estoque/baixar`)
      .send({ quantidade: 2 }).expect(400);
  });
  // Usuários
  it('POST - deve cadastrar usuário com senha protegida', async () => {
    const resposta = await api().post('/usuarios').send({
      nome: 'Novo Cliente', email: 'novo@teste.com', senha: 'NovoCliente@2026',
    }).expect(201);
    expect(resposta.body.usuario.perfil).toBe('cliente');
    expect(resposta.body.usuario.senha).toBeUndefined();
    const salvo = await connection.collection('usuarios').findOne({ email: 'novo@teste.com' });
    expect(salvo).not.toBeNull();
    expect(salvo?.senha).not.toBe('NovoCliente@2026');
    expect(salvo?.senha).toMatch(/^\$2[aby]\$/);
  });

  it('POST - deve bloquear email duplicado', async () => {
    await api().post('/usuarios').send(cliente).expect(409);
  });

  it('POST - deve bloquear email inválido', async () => {
    await api().post('/usuarios').send({ ...cliente, email: 'email-invalido' }).expect(400);
  });

  it('POST - deve impedir cadastro como administrador', async () => {
    await api().post('/usuarios').send({
      nome: 'Usuario Teste', email: 'outro@teste.com', senha: 'UsuarioTeste@2026', perfil: 'admin',
    }).expect(400);
  });

  // Autenticação
  it('POST - deve realizar login e gerar JWT', async () => {
    const resposta = await api().post('/auth/login').send({
      email: cliente.email, senha: cliente.senha,
    }).expect(200);
    expect(resposta.body.access_token).toBeTruthy();
    expect(resposta.body.usuario.senha).toBeUndefined();
  });
   it('POST - deve bloquear senha incorreta', async () => {
    await api().post('/auth/login').send({
      email: cliente.email, senha: 'SenhaIncorreta',
    }).expect(401);
  });

  // Permissões reais: sem mock do AdminGuard
  it('POST - deve bloquear requisição sem token', async () => {
    await api().post('/produtos').send(dados).expect(401);
  });

  it('POST - deve bloquear token inválido', async () => {
    await api().post('/produtos').set('Authorization', 'Bearer token-invalido')
      .send(dados).expect(401);
  });

  it('POST - deve impedir cliente de cadastrar produto', async () => {
    await api().post('/produtos').set('Authorization', `Bearer ${tokenCliente}`)
      .send(dados).expect(403);
  });

  it('PATCH - deve impedir cliente de alterar produto', async () => {
    const produto = await cadastrarProduto();
    await api().patch(`/produtos/${produto._id}`).set('Authorization', `Bearer ${tokenCliente}`)
      .send({ preco: 1 }).expect(403);
  });

  it('DELETE - deve impedir cliente de excluir produto', async () => {
    const produto = await cadastrarProduto();
    await api().delete(`/produtos/${produto._id}`).set('Authorization', `Bearer ${tokenCliente}`)
      .expect(403);
  });
  it('PATCH - deve impedir cliente de alterar estoque', async () => {
    const produto = await cadastrarProduto();
    await api().patch(`/produtos/${produto._id}/estoque/baixar`)
      .set('Authorization', `Bearer ${tokenCliente}`).send({ quantidade: 2 }).expect(403);
  });
});