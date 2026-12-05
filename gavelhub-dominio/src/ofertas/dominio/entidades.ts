export type EstadoOferta = 'ACEPTADA' | 'RECHAZADA' | 'SUPERADA' | 'ANULADA';

export const ESTADOS_VIGENTES: EstadoOferta[] = ['ACEPTADA', 'SUPERADA'];

export interface Oferta {
  id: string;
  loteId: string;
  usuarioId: string;
  cantidad: number;
  estado: EstadoOferta;
  fechaHora: Date;
  motivo?: string | null;
}

export interface OfertaAuditable extends Oferta {
  usuario: { id: string; correo: string };
}
