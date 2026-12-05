import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  NotFoundException,
  ConflictException,
  ParseUUIDPipe,
  HttpCode,
  Res,
  Req,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request, Response } from 'express';
import { opcionesSubidaImagen, type ArchivoSubido } from './subida-imagenes';
import { LotesService } from './lotes.service';
import { OfertasService } from '../ofertas/ofertas.service';
import { CrearLoteDto } from './dto/crear-lote.dto';
import { CambiarEstadoDto } from './dto/cambiar-estado.dto';
import { ConsultarLotesDto } from './dto/consultar-lotes.dto';
import { CrearOfertaDto } from '../ofertas/dto/crear-oferta.dto';
import {
  LoteNoEncontradoError,
  LoteNoAbiertoError,
} from './dominio/errores';
import {
  UsuarioNoEncontradoError,
} from '../usuarios/dominio/errores';
import {
  OfertaInsuficienteError,
  FueraDePeriodoError,
} from '../ofertas/dominio/errores';
import { Autenticado } from '../auth/decoradores/autenticado.decorator';
import { UsuarioActual } from '../auth/decoradores/usuario-actual.decorator';
import { Rol } from '../auth/dominio/usuario';
import { EditarLoteDto } from './dto/editar-lote.dto';
import { RetirarLoteDto } from './dto/retirar-lote.dto';
import { ProgramarSubastaDto } from './dto/programar-subasta.dto';
@Controller('lotes')
export class LotesController {
  constructor(
    private readonly lotesService: LotesService,
    private readonly ofertasService: OfertasService,
  ) { }

  @Get()
  async listar(@Query() dto: ConsultarLotesDto) {
    if (dto.estado || dto.pagina || dto.busqueda) {
      return this.lotesService.listarPaginado(dto);
    }
    return this.lotesService.listar();
  }

  @Get('en-vivo')
  @Autenticado(Rol.ADMIN)
  async obtenerMonitorMartillero() {
    const lotesAbiertos = await this.lotesService.obtenerAbiertos();

    return Promise.all(
      lotesAbiertos.map(async (lote) => {
        const ofertaMayor = await this.ofertasService.obtenerMayorOferta(lote.id);
        const todasLasOfertas = await this.ofertasService.listarPorLote(lote.id);

        const participantesUnicos = new Set(todasLasOfertas.map((o) => o.usuarioId)).size;

        return {
          id: lote.id,
          titulo: lote.descripcion,
          precioSalida: lote.precioSalida,
          incrementoMinimo: lote.incrementoMinimo,
          ofertaMayorActual: ofertaMayor ? ofertaMayor.cantidad : null,
          totalParticipantes: participantesUnicos,
          totalOfertas: todasLasOfertas.length,
          fechaHoraCierre: lote.fechaHoraCierre,
          estado: lote.estado,
        };
      }),
    );
  }
  // Debe ir antes de ':id' porque Nest revisa las rutas en orden
  @Get('admin/resumen')
  @Autenticado(Rol.ADMIN)
  obtenerResumen() {
    return this.lotesService.resumen();
  }

  @Get('admin/todos')
  @Autenticado(Rol.ADMIN)
  listarTodosAdmin() {
    return this.lotesService.listarTodos();
  }

  @Get(':id')
  async buscarPorId(@Param('id', ParseUUIDPipe) id: string) {
    const lote = await this.lotesService.buscarPorId(id);
    if (!lote) {
      throw new NotFoundException(`Lote con ID ${id} no encontrado`);
    }
    return lote;
  }

  @Post()
  @Autenticado(Rol.ADMIN)
  registrar(@Body() dto: CrearLoteDto) {
    return this.lotesService.registrar(dto);
  }

  @Post('imagenes')
  @Autenticado(Rol.ADMIN)
  @UseInterceptors(FileInterceptor('imagen', opcionesSubidaImagen))
  subirImagen(
    @UploadedFile() archivo: ArchivoSubido | undefined,
    @Req() req: Request,
  ) {
    if (!archivo) {
      throw new BadRequestException('Selecciona una imagen JPG, PNG o WEBP de hasta 5 MB.');
    }
    const base = process.env.API_URL ?? `${req.protocol}://${req.get('host')}`;
    return { url: `${base}/uploads/lotes/${archivo.filename}` };
  }

  @Patch(':id/programar')
  @Autenticado(Rol.ADMIN)
  programarSubasta(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ProgramarSubastaDto,
  ) {
    return this.lotesService.programarSubasta(id, dto);
  }

  @Patch(':id/estado')
  @Autenticado(Rol.ADMIN)
  actualizarEstado(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CambiarEstadoDto,
  ) {
    return this.lotesService.actualizarEstado(id, dto.estado);
  }

  @Patch(':id')
  @Autenticado(Rol.ADMIN)
  editar(@Param('id', ParseUUIDPipe) id: string, @Body() dto: EditarLoteDto) {
    return this.lotesService.editar(id, dto);
  }

  @Patch(':id/retirar')
  @Autenticado(Rol.ADMIN)
  retirar(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RetirarLoteDto,
  ) {
    return this.lotesService.retirar(id, dto.motivo);
  }

  @Post(':id/cerrar')
  @HttpCode(200)
  @Autenticado(Rol.ADMIN)
  cerrarYDeclararResultado(@Param('id', ParseUUIDPipe) id: string) {
    return this.lotesService.cerrarYDeclararResultado(id);
  }
}

@Controller('lotes/:loteId/ofertas')
@Autenticado()
export class OfertasController {
  constructor(private readonly ofertasService: OfertasService) { }

  /**
   * GET /lotes/:loteId/ofertas
   * Historial público de ofertas de un lote ordenado por fecha de recepción
   */
  @Get()
  listarPorLote(@Param('loteId', ParseUUIDPipe) loteId: string) {
    return this.ofertasService.listarPorLote(loteId);
  }

  /**
   * GET /lotes/:loteId/ofertas/mayor
   * Obtiene la oferta vigente más alta de un lote
   */
  @Get('mayor')
  async obtenerMayor(@Param('loteId', ParseUUIDPipe) loteId: string) {
    const oferta = await this.ofertasService.obtenerMayorOferta(loteId);
    if (!oferta) {
      throw new NotFoundException(`No hay ofertas registradas para el lote ${loteId}`);
    }
    return oferta;
  }

  /**
   * POST /lotes/:loteId/ofertas
   * Registra una nueva postura en tiempo real
   */
  @Post()
  @HttpCode(201)
  async crear(
    @Param('loteId', ParseUUIDPipe) loteId: string,
    @UsuarioActual('sub') usuarioId: string,
    @Body() dto: CrearOfertaDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const oferta = await this.ofertasService.crear(loteId, usuarioId, dto);
      res.setHeader('Location', `/lotes/${loteId}/ofertas/${oferta.id}`);
      return oferta;
    } catch (error) {
      if (
        error instanceof LoteNoEncontradoError ||
        error instanceof UsuarioNoEncontradoError
      ) {
        throw new NotFoundException(error.message);
      }
      if (
        error instanceof LoteNoAbiertoError ||
        error instanceof OfertaInsuficienteError ||
        error instanceof FueraDePeriodoError
      ) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }
}