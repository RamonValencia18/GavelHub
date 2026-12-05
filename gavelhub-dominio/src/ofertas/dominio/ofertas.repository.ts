import { Oferta, OfertaAuditable } from './entidades';

export interface OfertaRepository {
  buscarPorId(ofertaId: string): Promise<Oferta | null>;
  buscarPorLote(loteId: string): Promise<Oferta[]>;
  buscarParaAuditoria(loteId: string): Promise<OfertaAuditable[]>;
  obtenerOfertaMayor(loteId: string): Promise<Oferta | null>;
  guardar(oferta: Omit<Oferta, 'id'>): Promise<Oferta>;
  anular(ofertaId: string, motivo: string): Promise<void>;
  recalcularVigente(loteId: string): Promise<void>;
}
