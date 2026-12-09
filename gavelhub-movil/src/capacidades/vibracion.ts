import * as Haptics from 'expo-haptics';

// Sin vibración se ignora
async function seguro(accion: () => Promise<void>) {
    try {
        await accion();
    } catch {
    }
}

export const vibracion = {
    seleccion: () => seguro(() => Haptics.selectionAsync()),
    toque: () => seguro(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
    exito: () => seguro(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
    error: () => seguro(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
};
