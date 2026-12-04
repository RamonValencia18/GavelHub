import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  LoteRepository,
  FiltrosConsultaLotes,
  ResultadoPaginado
} from './dominio/lotes.repository';
import { LOTE_REPOSITORY } from './lotes.tokens';
import { Lote, LoteMedia } from './dominio/entidades';
import { CrearLoteDto } from './dto/crear-lote.dto';
import { EditarLoteDto } from './dto/editar-lote.dto';
import { ProgramarSubastaDto } from './dto/programar-subasta.dto';
import { EstadoLote } from './dominio/entidades';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LotesService {
  constructor(
    @Inject(LOTE_REPOSITORY)
    private readonly loteRepo: LoteRepository,
    private readonly prisma: PrismaService
  ) { }

  listar(): Promise<Lote[]> {
    return this.loteRepo.listar();
  }

  listarTodos(): Promise<Lote[]> {
    return this.loteRepo.listarTodos();
  }

  listarPaginado(filtros: FiltrosConsultaLotes): Promise<ResultadoPaginado<Lote>> {
    return this.loteRepo.listarPaginado(filtros);
  }

  obtenerAbiertos(): Promise<Lote[]> {
    return this.loteRepo.buscarPorEstado('ABIERTO');
  }

  buscarPorId(id: string): Promise<Lote | null> {
    return this.loteRepo.buscarPorId(id);
  }

  crear(datos: Omit<Lote, 'id' | 'mediaList'>): Promise<Lote> {
    return this.loteRepo.guardar(datos);
  }

  // Registra un lote nuevo en borrador con sus fotos
  async registrar(dto: CrearLoteDto) {
    const reserva = dto.precioReserva ?? 0;

    if (reserva > 0 && reserva < dto.precioSalida) {
      throw new BadRequestException(
        'El precio de reserva no puede ser menor que el precio de salida.',
      );
    }

    return this.prisma.lote.create({
      data: {
        descripcion: dto.descripcion.trim(),
        estadoConservacion: dto.estadoConservacion.trim(),
        precioSalida: dto.precioSalida,
        incrementoMinimo: dto.incrementoMinimo,
        precioReserva: reserva,
        estado: 'BORRADOR',
        mediaList: {
          create: dto.mediaList.map((m) => ({
            url: m.url,
            descripcion: m.descripcion || 'Fotografía de catálogo',
          })),
        },
      },
      include: { mediaList: true },
    });
  }

  // Pone fecha de apertura y cierre al lote y lo publica
  async programarSubasta(id: string, dto: ProgramarSubastaDto) {
    const lote = await this.prisma.lote.findUnique({
      where: { id },
      include: { ofertas: true },
    });

    if (!lote) {
      throw new NotFoundException(`Lote con ID ${id} no encontrado.`);
    }

    const ahora = new Date();
    const yaAbrio =
      !!lote.fechaHoraApertura && lote.fechaHoraApertura <= ahora;
    const sePuedeProgramar =
      lote.estado === 'BORRADOR' ||
      (lote.estado === 'PUBLICADO' && !yaAbrio && lote.ofertas.length === 0);

    if (!sePuedeProgramar) {
      throw new ConflictException(
        `No se puede programar un lote en estado ${lote.estado} que ya abrió o tiene ofertas.`,
      );
    }

    if (dto.fechaHoraApertura <= ahora) {
      throw new BadRequestException(
        'La apertura debe ser una fecha y hora futura.',
      );
    }

    if (dto.fechaHoraCierre <= dto.fechaHoraApertura) {
      throw new BadRequestException(
        'El cierre debe ser posterior a la apertura.',
      );
    }

    return this.prisma.lote.update({
      where: { id },
      data: {
        fechaHoraApertura: dto.fechaHoraApertura,
        fechaHoraCierre: dto.fechaHoraCierre,
        estado: 'PUBLICADO',
      },
      include: { mediaList: true, ofertas: true },
    });
  }

  actualizarEstado(id: string, estado: Lote['estado']): Promise<Lote | null> {
    return this.loteRepo.actualizarEstado(id, estado);
  }

  obtenerMedia(loteId: string): Promise<LoteMedia[]> {
    return this.loteRepo.buscarImagenesPorLote(loteId);
  }

  async editar(id: string, dto: EditarLoteDto) {
    const lote = await this.prisma.lote.findUnique({
      where: { id },
      include: { ofertas: true, mediaList: true },
    });

    if (!lote) {
      throw new NotFoundException(`Lote con ID ${id} no encontrado.`);
    }

    if (lote.estado === 'CERRADO' || lote.estado === 'RETIRADO') {
      throw new ConflictException(
        `No se puede editar un lote en estado ${lote.estado}.`,
      );
    }

    const ofertasActivas = lote.ofertas.filter(
      (o) => o.estado !== 'RECHAZADA',
    );

    if (ofertasActivas.length > 0) {
      throw new ConflictException(
        'Este lote ya cuenta con ofertas registradas y no puede modificarse; únicamente puede retirarse dejando constancia del motivo.',
      );
    }

    return this.prisma.lote.update({
      where: { id },
      data: {
        descripcion: dto.descripcion,
        mediaList: {
          deleteMany: {},
          create: dto.mediaList.map((m) => ({
            url: m.url,
            descripcion: m.descripcion || 'Fotografía de catálogo',
          })),
        },
      },
      include: { mediaList: true, ofertas: true, usuario: true, venta: true },
    });
  }

  async retirar(id: string, motivo: string) {
    const lote = await this.prisma.lote.findUnique({
      where: { id },
      include: { ofertas: true },
    });

    if (!lote) {
      throw new NotFoundException(`Lote con ID ${id} no encontrado.`);
    }

    if (lote.estado === 'CERRADO' || lote.estado === 'RETIRADO') {
      throw new ConflictException(
        `El lote ya se encuentra en estado ${lote.estado} y no puede retirarse.`,
      );
    }

    const postoresUnicos = Array.from(
      new Set(lote.ofertas.map((o) => o.usuarioId)),
    );

    if (postoresUnicos.length > 0) {
      console.log(
        `[NOTIFICACIÓN DE RETIRO] Lote ${id} retirado. Motivo: "${motivo}". Postores notificados: ${postoresUnicos.join(', ')}`,
      );
    }

    const loteActualizado = await this.prisma.lote.update({
      where: { id },
      data: { estado: 'RETIRADO' },
      include: { mediaList: true, ofertas: true, usuario: true, venta: true },
    });

    return {
      ...loteActualizado,
      motivoRetiro: motivo,
      postoresNotificados: postoresUnicos.length,
    };
  }

  async cerrarYDeclararResultado(id: string) {
    const lote = await this.prisma.lote.findUnique({
      where: { id },
      include: { ofertas: true },
    });

    if (!lote) {
      throw new NotFoundException(`Lote con ID ${id} no encontrado.`);
    }

    if (lote.estado === 'CERRADO' || lote.estado === 'RETIRADO') {
      throw new ConflictException(
        `El lote ya se encuentra en estado ${lote.estado}.`,
      );
    }

    const ofertasValidas = lote.ofertas.filter(
      (o) => o.estado === 'ACEPTADA' || o.estado === 'SUPERADA',
    );

    const ofertaMayor =
      ofertasValidas.length > 0
        ? ofertasValidas.reduce((max, curr) =>
          curr.cantidad > max.cantidad ? curr : max,
        )
        : null;

    const alcanzaReserva =
      !!ofertaMayor && ofertaMayor.cantidad >= lote.precioReserva;

    const loteCerrado = await this.prisma.lote.update({
      where: { id },
      data: { estado: 'CERRADO' },
      include: { mediaList: true, ofertas: true, usuario: true, venta: true },
    });

    if (alcanzaReserva && ofertaMayor) {
      const venta = await this.prisma.venta.create({
        data: {
          loteId: id,
          usuarioId: ofertaMayor.usuarioId,
          estadoPago: 'PENDIENTE',
        },
      });

      return {
        lote: { ...loteCerrado, venta },
        adjudicado: true,
        ganadorId: ofertaMayor.usuarioId,
        montoFinal: ofertaMayor.cantidad,
        venta,
      };
    }

    return {
      lote: loteCerrado,
      adjudicado: false,
      motivo: ofertaMayor
        ? `La oferta máxima ($${ofertaMayor.cantidad}) no alcanzó el precio de reserva ($${lote.precioReserva}).`
        : 'El lote cerró sin recibir ninguna oferta.',
    };
  }
}