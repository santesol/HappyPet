import {Controller,Post,Body,} from '@nestjs/common';
import {ApiTags,ApiOperation,ApiResponse,} from '@nestjs/swagger';
import { UsuariosService } from './usuarios.service';
import { CreateUsuarioDto } from './dto/create-usuario.dto';

@ApiTags('Usuarios')
@Controller('usuarios')
export class UsuariosController {

  constructor(
    private readonly usuariosService: UsuariosService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Cadastrar um usuário' })
  @ApiResponse({
    status: 201,
    description: 'Usuário cadastrado',
  })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos',
  })
  @ApiResponse({
    status: 409,
    description: 'Email já cadastrado',
  })
  create(@Body() dados: CreateUsuarioDto) {
    return this.usuariosService.create(dados);
  }
}