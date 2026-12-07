import * as Haptics from 'expo-haptics';

// Si el aparato no tiene vibración o falla, se ignora para no romper la acción
async function seguro(accion: () => Promise<void>) {
    try {
        await accion();
    } catch {
        // sin vibración disponible
    }
}

export const vibracion = {
    seleccion: () => seguro(() => Haptics.selectionAsync()),
    toque: () => seguro(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
    exito: () => seguro(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
    error: () => seguro(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
};
