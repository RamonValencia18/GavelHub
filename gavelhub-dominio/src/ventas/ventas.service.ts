import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { VentaRepository } from '../ventas/dominio/ventas.repository';
import { VENTA_REPOSITORY } from './ventas.tokens';
import { EstadoPago, Venta, VentaAdmin } from '../ventas/dominio/entidades';
import { LotesService } from '../lotes/lotes.service';
import { CrearVentaDto } from './dto/crear-venta.dto';
import { LoteNoEncontradoError } from '../lotes/dominio/errores';
import {
  MontoInsuficienteError,
  VentaExistenteError,
} from './dominio/errores';
import { OfertasService } from 'src/ofertas/ofertas.service';
import { PrismaService } from '../prisma/prisma.service';

const DIAS_PARA_PAGAR = 3;
const ESTADOS_VALIDOS = ['ACEPTADA', 'SUPERADA'] as const;

@Injectable()
export class VentasService {
  constructor(
    @Inject(VENTA_REPOSITORY)
    private readonly ventaRepo: VentaRepository,
    private readonly lotesService: LotesService,
    private readonly ofertasService: OfertasService,
    private readonly prisma: PrismaService,
  ) {}

  async buscarPorLote(loteId: string): Promise<Venta | null> {
    return this.ventaRepo.buscarPorLote(loteId);
  }

  async buscarPorUsuario(usuarioId: string): Promise<Venta[]> {
    return this.ventaRepo.buscarPorUsuario(usuarioId);
  }

  async crear(dto: CrearVentaDto): Promise<Venta> {
    const { loteId, usuarioId } = dto;
    const lote = await this.lotesService.buscarPorId(loteId);
    if (!lote) {
      throw new LoteNoEncontradoError(loteId);
    }

    const ventaExistente = await this.ventaRepo.buscarPorLote(loteId);
    if (ventaExistente) {
      throw new VentaExistenteError(loteId);
    }

    const mayor = await this.ofertasService.obtenerMayorOferta(loteId);
    if (!mayor || mayor.cantidad < lote.precioReserva) {
      throw new MontoInsuficienteError(
        mayor?.cantidad ?? 0,
        lote.precioReserva,
      );
    }
    return this.ventaRepo.guardar({
      estadoPago: 'PENDIENTE',
      loteId,
      usuarioId,
    });
  }

  async listarParaAdmin(): Promise<VentaAdmin[]> {
    return this.listarConDetalle();
  }

  // Ventas del participante con monto final y fecha límite de pago
  async listarDelParticipante(usuarioId: string): Promise<VentaAdmin[]> {
    return this.listarConDetalle(usuarioId);
  }

  private async listarConDetalle(usuarioId?: string): Promise<VentaAdmin[]> {
    const ventas = await this.prisma.venta.findMany({
      where: usuarioId ? { usuarioId } : undefined,
      include: {
        usuario: { select: { id: true, correo: true, bloqueado: true } },
        lote: {
          select: {
            id: true,
            descripcion: true,
            fechaHoraCierre: true,
            mediaList: { select: { url: true }, take: 1 },
          },
        },
      },
    });

    const resultado = await Promise.all(
      ventas.map(async (venta) => {
        const oferta = await this.prisma.oferta.findFirst({
          where: { loteId: venta.loteId, usuarioId: venta.usuarioId, estado: { in: [...ESTADOS_VALIDOS] } },
          orderBy: { cantidad: 'desc' },
          select: { cantidad: true },
        });
        const cierre = venta.lote.fechaHoraCierre;
        return {
          id: venta.id,
          estadoPago: venta.estadoPago,
          fechaPago: venta.fechaPago,
          entregado: venta.entregado,
          fechaEntrega: venta.fechaEntrega,
          montoFinal: oferta?.cantidad ?? null,
          fechaLimitePago: cierre ? new Date(cierre.getTime() + DIAS_PARA_PAGAR * 86400000) : null,
          lote: {
            id: venta.lote.id,
            descripcion: venta.lote.descripcion,
            fechaHoraCierre: cierre,
            portada: venta.lote.mediaList[0]?.url ?? null,
          },
          usuario: venta.usuario,
        };
      }),
    );

    return resultado.sort((a, b) => (b.lote.fechaHoraCierre?.getTime() ?? 0) - (a.lote.fechaHoraCierre?.getTime() ?? 0));
  }

  async actualizarEstadoPago(id: string, estadoPago: EstadoPago): Promise<VentaAdmin> {
    const venta = await this.buscarOFallar(id);

    if (estadoPago === 'PAGADO' && venta.estadoPago !== 'PENDIENTE') {
      throw new ConflictException('Solo se puede registrar el pago de una venta pendiente.');
    }
    if ((estadoPago === 'INCUMPLIDO' || estadoPago === 'CANCELADO') && venta.estadoPago !== 'PENDIENTE') {
      throw new ConflictException('Solo se puede marcar como incumplida o cancelada una venta pendiente de pago.');
    }
    if (estadoPago === 'PENDIENTE') {
      throw new ConflictException('Una venta no puede regresar a pendiente desde el panel.');
    }

    await this.prisma.venta.update({
      where: { id },
      data: {
        estadoPago,
        fechaPago: estadoPago === 'PAGADO' ? new Date() : venta.fechaPago,
      },
    });
    return this.buscarParaAdmin(id);
  }

  async registrarEntrega(id: string): Promise<VentaAdmin> {
    const venta = await this.buscarOFallar(id);
    if (venta.estadoPago !== 'PAGADO') {
      throw new ConflictException('El lote solo se puede entregar después de registrar el pago.');
    }
    if (venta.entregado) {
      throw new ConflictException('Este lote ya se registró como entregado.');
    }
    await this.prisma.venta.update({
      where: { id },
      data: { entregado: true, fechaEntrega: new Date() },
    });
    return this.buscarParaAdmin(id);
  }

  async ofrecerASiguiente(id: string): Promise<VentaAdmin> {
    const venta = await this.buscarOFallar(id);
    if (venta.estadoPago !== 'INCUMPLIDO' && venta.estadoPago !== 'CANCELADO') {
      throw new ConflictException('Solo se puede ofrecer el lote a otra persona cuando el ganador incumplió el pago.');
    }

    const lote = await this.prisma.lote.findUnique({ where: { id: venta.loteId } });
    const ofertas = await this.prisma.oferta.findMany({
      where: {
        loteId: venta.loteId,
        usuarioId: { not: venta.usuarioId },
        estado: { in: [...ESTADOS_VALIDOS] },
        usuario: { bloqueado: false },
      },
      orderBy: [{ cantidad: 'desc' }, { fechaHora: 'asc' }],
    });
    const siguiente = ofertas.find((o) => o.cantidad >= (lote?.precioReserva ?? 0));
    if (!siguiente) {
      throw new ConflictException('No hay otra oferta de un participante activo que alcance el precio de reserva.');
    }

    await this.prisma.venta.update({
      where: { id },
      data: {
        usuarioId: siguiente.usuarioId,
        estadoPago: 'PENDIENTE',
        fechaPago: null,
        entregado: false,
        fechaEntrega: null,
      },
    });
    return this.buscarParaAdmin(id);
  }

  private async buscarParaAdmin(id: string): Promise<VentaAdmin> {
    const venta = (await this.listarParaAdmin()).find((v) => v.id === id);
    if (!venta) {
      throw new NotFoundException(`No se encontró la venta con id ${id}.`);
    }
    return venta;
  }

  private async buscarOFallar(id: string) {
    const venta = await this.prisma.venta.findUnique({ where: { id } });
    if (!venta) {
      throw new NotFoundException(`No se encontró la venta con id ${id}.`);
    }
    return venta;
  }
}
