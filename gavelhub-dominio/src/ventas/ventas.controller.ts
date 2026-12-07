import {
  Body,
  ConflictException,
  Controller,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { VentasService } from './ventas.service';
import { CrearVentaDto } from './dto/crear-venta.dto';
import { ActualizarPagoDto } from './dto/actualizar-pago.dto';
import { LoteNoEncontradoError } from '../lotes/dominio/errores';
import { VentaExistenteError } from './dominio/errores';
import { Autenticado } from 'src/auth/decoradores/autenticado.decorator';
import { Roles } from 'src/auth/decoradores/roles.decorator';
import { Rol } from 'src/auth/dominio/usuario';
import { UsuarioActual } from 'src/auth/decoradores/usuario-actual.decorator';

@Controller('ventas')
@Autenticado()
export class VentasController {
  constructor(private readonly servicio: VentasService) {}

  @Get()
  @Autenticado(Rol.ADMIN)
  listarParaAdmin() {
    return this.servicio.listarParaAdmin();
  }

  @Get('mis-lotes')
  listarMisLotes(@UsuarioActual('sub') usuarioId: string) {
    return this.servicio.listarDelParticipante(usuarioId);
  }

  @Get('lote/:loteId')
  @Autenticado(Rol.ADMIN)
  async buscarPorLote(@Param('loteId', ParseUUIDPipe) loteId: string) {
    const venta = await this.servicio.buscarPorLote(loteId);
    if (!venta) {
      throw new NotFoundException(
        `No hay venta asociada al lote con id ${loteId}`,
      );
    }
    return venta;
  }

  @Post()
  @HttpCode(201)
  @Roles(Rol.ADMIN)
  async crear(@Body() dto: CrearVentaDto) {
    try {
      return await this.servicio.crear(dto);
    } catch (error) {
      if (error instanceof LoteNoEncontradoError) {
        throw new NotFoundException(error.message);
      }
      if (error instanceof VentaExistenteError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  @Patch(':id/pago')
  @Roles(Rol.ADMIN)
  actualizarPago(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ActualizarPagoDto,
  ) {
    return this.servicio.actualizarEstadoPago(id, dto.estadoPago);
  }

  @Patch(':id/entrega')
  @Roles(Rol.ADMIN)
  registrarEntrega(@Param('id', ParseUUIDPipe) id: string) {
    return this.servicio.registrarEntrega(id);
  }

  @Post(':id/reasignar')
  @HttpCode(200)
  @Roles(Rol.ADMIN)
  ofrecerASiguiente(@Param('id', ParseUUIDPipe) id: string) {
    return this.servicio.ofrecerASiguiente(id);
  }
}
