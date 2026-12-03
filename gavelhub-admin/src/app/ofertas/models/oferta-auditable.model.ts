export interface OfertaAuditable {
  id: string;
  loteId: string;
  cantidad: number;
  fechaHora: string | Date; // 1. Permite Date si parseas la fecha en el frontend
  usuarioId: string;
  estado: 'ACEPTADA' | 'SUPERADA' | 'RECHAZADA';
  motivoRechazo?: string | null;  // 2. Acepta null explícito del backend
  motivoAnulacion?: string | null;
  anuladoPorId?: string | null;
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