import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import {ConfigModule,ConfigService,} from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsuariosModule } from '../usuarios/usuarios.module';
import { AdminGuard } from './guards/admin.guard';
import { JwtGuard } from './guards/jwt.guard';

@Module({
  imports: [
    UsuariosModule,

    JwtModule.registerAsync({
      imports: [ConfigModule],

      inject: [ConfigService],

      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>(
          'JWT_SECRET',
        ),

        signOptions: {
          expiresIn: '1h',
          algorithm: 'HS256',
        },
      }),
    }),
  ],

  controllers: [AuthController],
  providers: [AuthService,AdminGuard,JwtGuard],
  exports: [AuthService,JwtModule,UsuariosModule,AdminGuard,JwtGuard],
})
export class AuthModule {}