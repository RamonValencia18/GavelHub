import { LoteAdmin } from '../../lotes/models/lote-admin.model';

export type EstadoPago = 'PENDIENTE' | 'PAGADO' | 'CANCELADO';

export interface VentaAdmin {
    id: string;
    estadoPago: EstadoPago;
    loteId: string;
    usuarioId: string;
    lote: LoteAdmin;
    montoFinal: number | null;
}