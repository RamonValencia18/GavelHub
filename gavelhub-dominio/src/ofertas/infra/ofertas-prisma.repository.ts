import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { OfertaRepository } from '../dominio/ofertas.repository';
import { ESTADOS_VIGENTES, Oferta, OfertaAuditable } from '../dominio/entidades';

@Injectable()
export class PrismaOfertaRepository implements OfertaRepository {
  constructor(private readonly prisma: PrismaService) {}

  async buscarPorId(ofertaId: string): Promise<Oferta | null> {
    return this.prisma.oferta.findUnique({ where: { id: ofertaId } });
  }

  async buscarPorLote(loteId: string): Promise<Oferta[]> {
    return this.prisma.oferta.findMany({
      where: { loteId, estado: { in: ESTADOS_VIGENTES } },
      orderBy: { cantidad: 'desc' },
    });
  }

  async buscarParaAuditoria(loteId: string): Promise<OfertaAuditable[]> {
    return this.prisma.oferta.findMany({
      where: { loteId },
      include: { usuario: { select: { id: true, correo: true } } },
      orderBy: { fechaHora: 'desc' },
    });
  }

  async obtenerOfertaMayor(loteId: string): Promise<Oferta | null> {
    return this.prisma.oferta.findFirst({
      where: { loteId, estado: { in: ESTADOS_VIGENTES } },
      orderBy: [{ cantidad: 'desc' }, { fechaHora: 'asc' }],
    });
  }

  async guardar(oferta: Omit<Oferta, 'id'>): Promise<Oferta> {
    return this.prisma.oferta.create({ data: oferta });
  }

  async anular(ofertaId: string, motivo: string): Promise<void> {
    await this.prisma.oferta.update({
      where: { id: ofertaId },
      data: { estado: 'ANULADA', motivo },
    });
  }

  async recalcularVigente(loteId: string): Promise<void> {
    const mayor = await this.obtenerOfertaMayor(loteId);
    await this.prisma.$transaction([
      this.prisma.oferta.updateMany({
        where: { loteId, estado: { in: ESTADOS_VIGENTES } },
        data: { estado: 'SUPERADA' },
      }),
      ...(mayor
        ? [this.prisma.oferta.update({ where: { id: mayor.id }, data: { estado: 'ACEPTADA' } })]
        : []),
    ]);
  }
}
