export interface OfertaAuditable {
  id: string;
  loteId: string;
  monto: number;
  fechaHora: string;
  usuarioId: string;
  usuarioNombre: string;
  usuarioCorreo: string;
  estado: 'ACEPTADA' | 'SUPERADA' | 'RECHAZADA' | 'ANULADA';
  motivoRechazo?: string;
  motivoAnulacion?: string;
  anuladoPorId?: string;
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