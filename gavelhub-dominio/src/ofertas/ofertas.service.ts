import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { OfertaRepository } from './dominio/ofertas.repository';
import { OFERTA_REPOSITORY } from './ofertas.tokens';
import { Oferta, OfertaAuditable } from './dominio/entidades';
import { LotesService } from '../lotes/lotes.service';
import { UsuariosService } from '../usuarios/usuarios.service';
import { CrearOfertaDto } from './dto/crear-oferta.dto.js';
import {
  FueraDePeriodoError,
  OfertaInsuficienteError,
} from './dominio/errores';
import {
  LoteNoEncontradoError,
  LoteNoAbiertoError,
} from '../lotes/dominio/errores.js';
import { ParticipanteBloqueadoError, UsuarioNoEncontradoError } from '../usuarios/dominio/errores.js';
@Injectable()
export class OfertasService {
  constructor(
    @Inject(OFERTA_REPOSITORY)
    private readonly ofertaRepo: OfertaRepository,
    private readonly lotesService: LotesService,
    private readonly usuariosService: UsuariosService,
  ) {}

  listarPorLote(loteId: string): Promise<Oferta[]> {
    return this.ofertaRepo.buscarPorLote(loteId);
  }

  listarParaAuditoria(loteId: string): Promise<OfertaAuditable[]> {
    return this.ofertaRepo.buscarParaAuditoria(loteId);
  }

  obtenerMayorOferta(loteId: string): Promise<Oferta | null> {
    return this.ofertaRepo.obtenerOfertaMayor(loteId);
  }

  async crear(
    loteId: string,
    usuarioId: string,
    dto: CrearOfertaDto,
  ): Promise<Oferta> {
    const lote = await this.lotesService.buscarPorId(loteId);
    if (!lote) {
      throw new LoteNoEncontradoError(loteId);
    }

    const usuario = await this.usuariosService.buscarPorId(usuarioId);
    if (!usuario) {
      throw new UsuarioNoEncontradoError(usuarioId);
    }

    const fechaHora = new Date();
    const rechazar = async (error: Error): Promise<never> => {
      await this.ofertaRepo.guardar({
        loteId,
        usuarioId,
        cantidad: dto.cantidad,
        estado: 'RECHAZADA',
        fechaHora,
        motivo: error.message,
      });
      throw error;
    };

    if (usuario.bloqueado) {
      return rechazar(new ParticipanteBloqueadoError(usuarioId));
    }
    if (lote.estado !== 'ABIERTO') {
      return rechazar(new LoteNoAbiertoError(loteId));
    }
    if (!lote.fechaHoraApertura || !lote.fechaHoraCierre || fechaHora < lote.fechaHoraApertura || fechaHora > lote.fechaHoraCierre) {
      return rechazar(new FueraDePeriodoError(loteId, 'FUERA_DE_PERIODO'));
    }

    const ofertaMayor = await this.ofertaRepo.obtenerOfertaMayor(loteId);
    const montoMinimo = ofertaMayor
      ? ofertaMayor.cantidad + lote.incrementoMinimo
      : lote.precioSalida;

    if (dto.cantidad < montoMinimo) {
      return rechazar(new OfertaInsuficienteError(dto.cantidad, montoMinimo));
    }

    const oferta = await this.ofertaRepo.guardar({
      loteId,
      usuarioId,
      cantidad: dto.cantidad,
      estado: 'ACEPTADA',
      fechaHora,
    });
    await this.ofertaRepo.recalcularVigente(loteId);
    return oferta;
  }

  async anularOferta(ofertaId: string, motivo: string): Promise<void> {
    const oferta = await this.ofertaRepo.buscarPorId(ofertaId);
    if (!oferta) {
      throw new NotFoundException(`No existe la oferta ${ofertaId}.`);
    }
    if (oferta.estado === 'ANULADA' || oferta.estado === 'RECHAZADA') {
      throw new ConflictException(
        `Esta oferta ya está ${oferta.estado === 'ANULADA' ? 'anulada' : 'rechazada'} y no se puede anular.`,
      );
    }
    const lote = await this.lotesService.buscarPorId(oferta.loteId);
    if (lote && (lote.estado === 'CERRADO' || lote.estado === 'RETIRADO')) {
      throw new ConflictException(
        `El lote ya está ${lote.estado === 'CERRADO' ? 'cerrado' : 'retirado'}. Sus ofertas ya no se pueden anular.`,
      );
    }
    await this.ofertaRepo.anular(ofertaId, motivo.trim());
    await this.ofertaRepo.recalcularVigente(oferta.loteId);
  }
}
