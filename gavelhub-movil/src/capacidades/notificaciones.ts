import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { colores } from '@/theme/colores';

const CANAL_OFERTAS = 'ofertas';
const disponible = Platform.OS !== 'web';

if (disponible) {
    // Muestra el aviso con la app abierta
    Notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldShowBanner: true,
            shouldShowList: true,
            shouldPlaySound: true,
            shouldSetBadge: false,
        }),
    });
}

export type EstadoAvisos = 'concedido' | 'negado' | 'no-disponible';

let estado: EstadoAvisos | null = null;

async function crearCanal(): Promise<void> {
    if (Platform.OS !== 'android') return;
    await Notifications.setNotificationChannelAsync(CANAL_OFERTAS, {
        name: 'Nuevas ofertas',
        description: 'Avisos cuando alguien oferta en una subasta en curso',
        importance: Notifications.AndroidImportance.HIGH,
        lightColor: colores.dorado,
        vibrationPattern: [0, 200, 120, 200],
    });
}

// Pide permiso solo la primera vez
export async function prepararNotificaciones(): Promise<EstadoAvisos> {
    if (!disponible) return 'no-disponible';
    if (estado !== null) return estado;
    try {
        await crearCanal();
        const actual = await Notifications.getPermissionsAsync();
        const concedido = actual.granted || (await Notifications.requestPermissionsAsync()).granted;
        estado = concedido ? 'concedido' : 'negado';
    } catch {
        estado = 'no-disponible';
    }
    return estado;
}

// Relee el permiso sin preguntar
export async function revisarPermiso(): Promise<EstadoAvisos> {
    if (!disponible) return 'no-disponible';
    try {
        const actual = await Notifications.getPermissionsAsync();
        estado = actual.granted ? 'concedido' : 'negado';
    } catch {
        estado = 'no-disponible';
    }
    return estado;
}

export interface AvisoOferta {
    loteId: string;
    titulo: string;
    monto: string;
    meSuperaron: boolean;
}

export async function avisarNuevaOferta(aviso: AvisoOferta): Promise<void> {
    if ((await prepararNotificaciones()) !== 'concedido') return;
    try {
        await Notifications.scheduleNotificationAsync({
            content: {
                title: aviso.meSuperaron ? 'Superaron tu oferta' : 'Nueva oferta',
                body: aviso.meSuperaron
                    ? `${aviso.titulo} ya va en ${aviso.monto}. Entra para volver a ofertar.`
                    : `${aviso.titulo} subió a ${aviso.monto}.`,
                data: { loteId: aviso.loteId },
                sound: true,
                color: colores.dorado,
            },
            trigger: Platform.OS === 'android' ? { channelId: CANAL_OFERTAS } : null,
        });
    } catch {
        // Si falla, la app sigue
    }
}

export function alTocarNotificacion(abrirLote: (loteId: string) => void): () => void {
    if (!disponible) return () => {};
    const suscripcion = Notifications.addNotificationResponseReceivedListener((respuesta) => {
        const loteId = respuesta.notification.request.content.data?.loteId;
        if (typeof loteId === 'string') abrirLote(loteId);
    });
    return () => suscripcion.remove();
}
