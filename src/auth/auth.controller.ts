import {Controller,Post,Body,HttpCode,HttpStatus,} from '@nestjs/common';
import {ApiTags,ApiOperation,ApiResponse,} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@ApiTags('Autenticacao')
@Controller('auth')
export class AuthController {

  constructor(
    private readonly authService: AuthService,
  ) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Realizar login' })
  @ApiResponse({
    status: 200,
    description: 'Login realizado com sucesso',
  })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos',
  })
  @ApiResponse({
    status: 401,
    description: 'Email ou senha inválidos',
  })
  login(@Body() dados: LoginDto) {
    return this.authService.login(dados);
  }
}