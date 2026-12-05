export interface ParticipanteDestacado {
    id: string;
    correo: string;
    ganados: number;
    monto: number;
}

export interface ResumenResultados {
    lotesVendidos: number;
    lotesNoVendidos: number;
    montoRecaudado: number;
    montoPorCobrar: number;
    promedioOfertasPorLote: number;
    lotesPorEstado: Record<'BORRADOR' | 'PUBLICADO' | 'ABIERTO' | 'CERRADO' | 'RETIRADO', number>;
    pendientes: {
        borradoresSinProgramar: number;
        lotesPorCerrar: number;
        pagosPendientes: number;
        entregasPendientes: number;
    };
    topParticipantes: ParticipanteDestacado[];
}
