import { useEffect, useRef } from 'react';
import { obtenerUsuarioId } from '@/api/auth.service';
import { avisarNuevaOferta, prepararNotificaciones } from '@/capacidades/notificaciones';
import { formatearMoneda, ofertasValidas, tituloLote } from '@/dominio/reglasLote';
import type { Lote, Oferta } from '@/dominio/lote';

function ofertaMasAlta(lote: Lote): Oferta | undefined {
    return ofertasValidas(lote).reduce<Oferta | undefined>(
        (max, o) => (!max || o.cantidad > max.cantidad ? o : max), undefined);
}

// Compara cada recarga con la anterior y avisa si un lote en curso tiene una oferta nueva de otra persona
export function useAvisosDeOfertas(lotes: Lote[]) {
    const anteriores = useRef<Map<string, string | undefined> | null>(null);

    useEffect(() => {
        void prepararNotificaciones();
    }, []);

    useEffect(() => {
        if (lotes.length === 0) return;
        const yo = obtenerUsuarioId();
        const previo = anteriores.current;
        const actual = new Map<string, string | undefined>();

        for (const lote of lotes) {
            if (lote.estado !== 'ABIERTO') continue;
            const mayor = ofertaMasAlta(lote);
            actual.set(lote.id, mayor?.id);

            // La primera carga solo guarda la foto, no avisa
            if (!previo || !mayor || !previo.has(lote.id)) continue;
            if (previo.get(lote.id) === mayor.id || mayor.usuarioId === yo) continue;

            void avisarNuevaOferta({
                loteId: lote.id,
                titulo: tituloLote(lote.descripcion),
                monto: formatearMoneda(mayor.cantidad),
                meSuperaron: !!yo && ofertasValidas(lote).some((o) => o.usuarioId === yo),
            });
        }

        anteriores.current = actual;
    }, [lotes]);
}
