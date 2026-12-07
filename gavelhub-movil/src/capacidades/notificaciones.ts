import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { colores } from '@/theme/colores';

const CANAL_OFERTAS = 'ofertas';
const disponible = Platform.OS !== 'web';

if (disponible) {
    // Muestra el aviso aunque la app esté abierta
    Notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldShowBanner: true,
            shouldShowList: true,
            shouldPlaySound: true,
            shouldSetBadge: false,
        }),
    });
}

let permitido: boolean | null = null;

// Crea el canal de Android y pide permiso una sola vez
export async function prepararNotificaciones(): Promise<boolean> {
    if (!disponible) return false;
    if (permitido !== null) return permitido;
    try {
        if (Platform.OS === 'android') {
            // En Android 13 el permiso no se puede pedir sin un canal creado
            await Notifications.setNotificationChannelAsync(CANAL_OFERTAS, {
                name: 'Nuevas ofertas',
                description: 'Avisos cuando alguien oferta en una subasta en curso',
                importance: Notifications.AndroidImportance.HIGH,
                lightColor: colores.dorado,
                vibrationPattern: [0, 200, 120, 200],
            });
        }
        const actual = await Notifications.getPermissionsAsync();
        permitido = actual.granted || (await Notifications.requestPermissionsAsync()).granted;
    } catch {
        permitido = false;
    }
    return permitido;
}

export interface AvisoOferta {
    loteId: string;
    titulo: string;
    monto: string;
    meSuperaron: boolean;
}

export async function avisarNuevaOferta(aviso: AvisoOferta): Promise<void> {
    if (!(await prepararNotificaciones())) return;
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
        // Si el sistema rechaza el aviso la app sigue normal
    }
}

// Abre el lote cuando el usuario toca la notificación
export function alTocarNotificacion(abrirLote: (loteId: string) => void): () => void {
    if (!disponible) return () => {};
    const suscripcion = Notifications.addNotificationResponseReceivedListener((respuesta) => {
        const loteId = respuesta.notification.request.content.data?.loteId;
        if (typeof loteId === 'string') abrirLote(loteId);
    });
    return () => suscripcion.remove();
}
