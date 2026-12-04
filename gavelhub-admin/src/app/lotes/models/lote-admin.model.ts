export type EstadoLote = 'BORRADOR' | 'PUBLICADO' | 'ABIERTO' | 'CERRADO' | 'RETIRADO';

export interface LoteMediaAdmin {
    id?: string;
    url: string;
    descripcion: string;
    loteId?: string;
}

export interface OfertaResumen {
    id: string;
    cantidad: number;
    estado: 'ACEPTADA' | 'SUPERADA' | 'RECHAZADA' | 'ANULADA';
    fechaHora: string | Date;
    usuarioId: string;
}

export interface VentaAdjudicada {
    id: string;
    estadoPago: 'PENDIENTE' | 'PAGADO' | 'INCUMPLIDO';
    loteId: string;
    usuarioId: string;
}

export interface LoteAdmin {
    id: string;
    descripcion: string;
    estadoConservacion?: string | null;
    estado: EstadoLote;
    precioSalida: number;
    incrementoMinimo: number;
    precioReserva: number;
    fechaHoraApertura: string | Date | null;
    fechaHoraCierre: string | Date | null;
    usuarioId: string;
    mediaList?: LoteMediaAdmin[];
    ofertas?: OfertaResumen[];
    venta?: VentaAdjudicada | null;
    motivoRetiro?: string | null;
}

export interface EditarLotePayload {
    descripcion: string;
    mediaList: { url: string; descripcion: string }[];
}

export interface RetirarLotePayload {
    motivo: string;
}

export interface ResultadoCierreLote {
    lote: LoteAdmin;
    adjudicado: boolean;
    motivo?: string;
    ganadorId?: string;
    montoFinal?: number;
    venta?: VentaAdjudicada | null;
}

export interface CrearLotePayload {
    descripcion: string;
    estadoConservacion?: string | null;
    precioSalida: number;
    incrementoMinimo: number;
    precioReserva?: number;
    mediaList: { url: string; descripcion: string }[];
}

export interface ProgramarSubastaPayload {
    fechaHoraApertura: string;
    fechaHoraCierre: string;
}