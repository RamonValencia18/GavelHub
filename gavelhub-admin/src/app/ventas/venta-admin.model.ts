export type EstadoPagoVenta = 'PENDIENTE' | 'PAGADO' | 'CANCELADO' | 'INCUMPLIDO';

export interface VentaAdmin {
    id: string;
    estadoPago: EstadoPagoVenta;
    fechaPago: string | null;
    entregado: boolean;
    fechaEntrega: string | null;
    montoFinal: number | null;
    fechaLimitePago: string | null;
    lote: { id: string; descripcion: string; fechaHoraCierre: string | null; portada: string | null };
    usuario: { id: string; correo: string; bloqueado: boolean };
}
