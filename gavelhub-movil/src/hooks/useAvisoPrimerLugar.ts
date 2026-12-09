import { useCallback, useEffect, useRef, useState } from 'react';
import { obtenerUsuarioId } from '@/api/auth.service';
import { vibracion } from '@/capacidades/vibracion';
import { ofertasValidas } from '@/dominio/reglasLote';
import type { Lote, Oferta } from '@/dominio/lote';

function lider(lote: Lote): Oferta | undefined {
    return ofertasValidas(lote).reduce<Oferta | undefined>(
        (max, o) => (!max || o.cantidad > max.cantidad ? o : max), undefined);
}

export function useAvisoPrimerLugar(lote: Lote | null) {
    const ibaGanando = useRef(false);
    const [montoSuperado, setMontoSuperado] = useState<number | null>(null);

    useEffect(() => {
        if (!lote) return;
        const yo = obtenerUsuarioId();
        const actual = lider(lote);
        const ganoAhora = !!yo && actual?.usuarioId === yo;

        if (ibaGanando.current && !ganoAhora && actual) {
            setMontoSuperado(actual.cantidad);
            void vibracion.error();
        }
        if (ganoAhora) setMontoSuperado(null);
        ibaGanando.current = ganoAhora;
    }, [lote]);

    const cerrar = useCallback(() => setMontoSuperado(null), []);

    return { montoSuperado, cerrar };
}
