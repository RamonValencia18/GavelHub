export type EstadoLote = 'BORRADOR' | 'PUBLICADO' | 'ABIERTO' | 'CERRADO' | 'RETIRADO';
export type EstadoOferta = 'ACEPTADA' | 'RECHAZADA' | 'SUPERADA' | 'ANULADA';

export interface LoteMedia {
  id: string;
  url: string;
  descripcion: string;
  loteId: string;
}

export interface Oferta {
  id: string;
  cantidad: number;
  estado: EstadoOferta;
  fechaHora: string;
  usuarioId: string;
  loteId: string;
}

export interface Lote {
  id: string;
  descripcion: string;
  estadoConservacion?: string | null;
  estado: EstadoLote;
  precioSalida: number;
  incrementoMinimo: number;
  precioReserva: number;
  fechaHoraApertura: string;
  fechaHoraCierre: string;
  ofertas?: Oferta[];
  mediaList?: LoteMedia[];
}