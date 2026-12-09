import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking } from 'react-native';
import { prepararNotificaciones, revisarPermiso, type EstadoAvisos } from '@/capacidades/notificaciones';

// Se relee al volver a la app
export function usePermisoAvisos() {
    const [estado, setEstado] = useState<EstadoAvisos | null>(null);

    useEffect(() => {
        let activo = true;
        void prepararNotificaciones().then((e) => { if (activo) setEstado(e); });

        const suscripcion = AppState.addEventListener('change', (s) => {
            if (s === 'active') void revisarPermiso().then((e) => { if (activo) setEstado(e); });
        });
        return () => { activo = false; suscripcion.remove(); };
    }, []);

    const abrirAjustes = useCallback(() => {
        Linking.openSettings().catch(() => {});
    }, []);

    return { estado, abrirAjustes };
}
