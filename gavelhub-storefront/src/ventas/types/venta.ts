import type { EstadoPago } from '../../common/types/enums';
import type { Usuario } from '../../usuarios/types/usuario';
import type { Lote } from '../../lotes/types/lote';

export interface Venta {
  id: string;
  estadoPago: EstadoPago;

  usuarioId: string;
  usuario?: Usuario;

  loteId: string;
  lote?: Lote;
}

// Venta con su lote, monto y plazos para Mis ganados
export interface VentaConDetalle extends Venta {
  monto?: number;
  fechaLimitePago?: string | Date | null;
  fechaPago?: string | Date | null;
  entregado?: boolean;
  fechaEntrega?: string | Date | null;
}

// Respuesta de GET /ventas/mis-lotes
export interface VentaDelParticipante {
  id: string;
  estadoPago: EstadoPago;
  fechaPago: string | null;
  entregado: boolean;
  fechaEntrega: string | null;
  montoFinal: number | null;
  fechaLimitePago: string | null;
  lote: { id: string; descripcion: string };
  usuario: { id: string };
}
