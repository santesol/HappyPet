import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { setServers } from 'node:dns';
import { existsSync } from 'node:fs';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  // Node's SRV resolver may not fall back to the next DNS server on Windows.
  // Load .env before Nest starts so MONGODB_DNS_SERVERS can override it.
  if (existsSync('.env')) {
    process.loadEnvFile('.env');
  }

  const dnsServers = process.env.MONGODB_DNS_SERVERS?.split(',')
    .map((server) => server.trim())
    .filter(Boolean);

  if (dnsServers?.length) {
    setServers(dnsServers);
  }

  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);

  // Conexão com o front-end Angular
  app.enableCors({
    origin: 'http://localhost:4200',
  });

  // Validação dos dados recebidos
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Configuração do Swagger
  const config = new DocumentBuilder()
    .setTitle('Happy Pet API')
    .setDescription('Documentação da API REST do e-commerce Happy Pet')
    .setVersion('1.0')
    .addTag('Produtos')
    .addBearerAuth()
    .build();

  if (configService.get('NODE_ENV') !== 'production') {
    const document = SwaggerModule.createDocument(app, config);

    SwaggerModule.setup('api', app, document);
  }

  const port = configService.get<number>('PORT', 3000);

  await app.listen(port);

  console.log(`Servidor: http://localhost:${port}`);
  console.log(`Swagger local: http://localhost:${port}/api`);
}

bootstrap();