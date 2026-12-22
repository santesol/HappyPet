import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProdutosModule } from './produtos/produtos.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { AuthModule } from './auth/auth.module';
import { PedidosModule } from './pedidos/pedidos.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    MongooseModule.forRootAsync({
      imports: [ConfigModule],

      inject: [ConfigService],

      useFactory: (configService: ConfigService) => ({
        uri: configService.getOrThrow<string>('DATABASE_URL'),
        dbName: 'happy_pet',
        lazyConnection: true,
        serverSelectionTimeoutMS: 5000,
        onConnectionCreate: (connection) => {
          void connection.asPromise().catch((error: unknown) => {
            const mensagem =
              error instanceof Error ? error.message : String(error);
            console.error(`MongoDB indisponível; API iniciada sem banco: ${mensagem}`);
          });

          return connection;
        },
      }),
    }),

    ProdutosModule,

    UsuariosModule,

    AuthModule,

    PedidosModule,
  ],

  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}