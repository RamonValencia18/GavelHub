import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { LoteRepository, FiltrosConsultaLotes, ResultadoPaginado } from '../dominio/lotes.repository';
import { EstadoLote, Lote, LoteMedia } from '../dominio/entidades';

@Injectable()
export class PrismaLoteRepository implements LoteRepository {
  constructor(private readonly prisma: PrismaService) {}

  // Lista los lotes para el portal, sin los borradores
  async listar(): Promise<Lote[]> {
    return this.prisma.lote.findMany({
      where: { estado: { not: 'BORRADOR' } },
      include: { mediaList: true, ofertas: true },
      orderBy: { fechaHoraCierre: 'asc' },
    });
  }

  // Lista todos los lotes para el admin, incluidos los borradores
  async listarTodos(): Promise<Lote[]> {
    return this.prisma.lote.findMany({
      include: { mediaList: true, ofertas: true },
      orderBy: { fechaHoraCierre: 'asc' },
    });
  }

  async buscarPorEstado(estado: EstadoLote): Promise<Lote[]> {
    return this.prisma.lote.findMany({
      where: { estado },
      include: { 
        mediaList: true, 
        ofertas: {
          orderBy: { cantidad: 'desc' },
        } 
      },
      orderBy: { fechaHoraCierre: 'asc' },
    });
  }

  async listarPaginado(filtros: FiltrosConsultaLotes): Promise<ResultadoPaginado<Lote>> {
    const { estado, busqueda, pagina = 1, limite = 10 } = filtros;
    const skip = (pagina - 1) * limite;

    const where: any = { estado: { not: 'BORRADOR' } };
    if (estado && estado !== 'BORRADOR') {
      where.estado = estado;
    }
    if (busqueda) {
      where.descripcion = {
        contains: busqueda,
        mode: 'insensitive',
      };
    }

    const [totalItems, datos] = await Promise.all([
      this.prisma.lote.count({ where }),
      this.prisma.lote.findMany({
        where,
        take: limite,
        skip,
        include: { 
          mediaList: true, 
          ofertas: {
            orderBy: { cantidad: 'desc' },
            take: 1,
          } 
        },
        orderBy: { fechaHoraCierre: 'asc' },
      }),
    ]);

    return {
      datos: datos as unknown as Lote[],
      totalItems,
      paginaActual: pagina,
      totalPaginas: Math.ceil(totalItems / limite),
    };
  }

  async buscarPorId(id: string): Promise<Lote | null> {
    return this.prisma.lote.findUnique({
      where: { id },
      include: { mediaList: true, ofertas: true, usuario: true, venta: true },
    });
  }

  async guardar(lote: Omit<Lote, 'id' | 'mediaList'>): Promise<Lote> {
    return this.prisma.lote.create({ data: lote });
  }

  async actualizarEstado(id: string, estado: EstadoLote): Promise<Lote | null> {
    try {
      return await this.prisma.lote.update({
        where: { id },
        data: { estado },
      });
    } catch {
      return null;
    }
  }

  async buscarImagenesPorLote(loteId: string): Promise<LoteMedia[]> {
    return this.prisma.loteMedia.findMany({ where: { loteId } });
  }

  async guardarImagenes(media: Omit<LoteMedia, 'id'>): Promise<LoteMedia> {
    return this.prisma.loteMedia.create({ data: media });
  }
}