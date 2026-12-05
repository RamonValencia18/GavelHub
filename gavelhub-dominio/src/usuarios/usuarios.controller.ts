import { Body, Controller, Get, Param, ParseUUIDPipe, Patch } from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { Autenticado } from 'src/auth/decoradores/autenticado.decorator';
import { Rol } from 'src/auth/dominio/usuario';
import { CambiarBloqueoDto } from './dto/cambiar-bloqueo.dto';

@Controller('usuarios')
@Autenticado(Rol.ADMIN)
export class UsuariosController {
  constructor(private readonly servicio: UsuariosService) {}

  @Get()
  listar() {
    return this.servicio.listarParaAdmin();
  }

  @Get(':id')
  buscar(@Param('id', ParseUUIDPipe) id: string) {
    return this.servicio.buscarParaAdmin(id);
  }

  @Patch(':id/bloqueo')
  cambiarBloqueo(@Param('id', ParseUUIDPipe) id: string, @Body() dto: CambiarBloqueoDto) {
    return this.servicio.cambiarBloqueo(id, dto.bloqueado, dto.motivo);
  }
}
