export interface OfertaAuditable {
  id: string;
  loteId: string;
  cantidad: number;
  fechaHora: string | Date; // 1. Permite Date si parseas la fecha en el frontend
  usuarioId: string;
  estado: 'ACEPTADA' | 'SUPERADA' | 'RECHAZADA' | 'ANULADA';
  motivo?: string | null;
  usuario?: { id: string; correo: string };
}

export interface LoteMonitor {
  id: string;
  titulo: string;
  precioSalida: number;
  incrementoMinimo: number;
  ofertaMayorActual: number | null;
  totalParticipantes: number;
  totalOfertas: number;
  fechaHoraCierre: string;
  estado: 'ABIERTO' | 'CERRADO' | 'CANCELADO';
}