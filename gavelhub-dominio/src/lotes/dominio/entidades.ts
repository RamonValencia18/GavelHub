export const ESTADO_LOTE = [
  'BORRADOR',
  'PUBLICADO',
  'ABIERTO',
  'CERRADO',
  'RETIRADO',
] as const;
export type EstadoLote = (typeof ESTADO_LOTE)[number];

export interface Lote {
  id: string;
  descripcion: string;
  estadoConservacion: string | null;
  estado: EstadoLote;
  precioSalida: number;
  incrementoMinimo: number;
  precioReserva: number;
  fechaHoraApertura: Date | null;
  fechaHoraCierre: Date | null;
  mediaList?: LoteMedia[];
}

export interface LoteMedia {
  id: string;
  loteId: string;
  url: string;
  descripcion: string;
}
