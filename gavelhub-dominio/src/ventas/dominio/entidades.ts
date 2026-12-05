export const ESTADO_PAGO = ['PENDIENTE', 'PAGADO', 'CANCELADO', 'INCUMPLIDO'] as const;
export type EstadoPago = (typeof ESTADO_PAGO)[number];

export interface Venta {
  id: string;
  loteId: string;
  usuarioId: string;
  estadoPago: EstadoPago;
  fechaPago?: Date | null;
  entregado?: boolean;
  fechaEntrega?: Date | null;
}

export interface VentaAdmin {
  id: string;
  estadoPago: EstadoPago;
  fechaPago: Date | null;
  entregado: boolean;
  fechaEntrega: Date | null;
  montoFinal: number | null;
  fechaLimitePago: Date | null;
  lote: { id: string; descripcion: string; fechaHoraCierre: Date | null; portada: string | null };
  usuario: { id: string; correo: string; bloqueado: boolean };
}
