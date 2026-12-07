import { Alert, Platform } from 'react-native';

// En web Alert.alert no muestra nada, por eso se usa el diálogo del navegador
export function avisar(titulo: string, mensaje: string) {
    if (Platform.OS === 'web') {
        window.alert(`${titulo}\n\n${mensaje}`);
        return;
    }
    Alert.alert(titulo, mensaje);
}

export function confirmar(titulo: string, mensaje: string, textoAccion: string): Promise<boolean> {
    if (Platform.OS === 'web') {
        return Promise.resolve(window.confirm(`${titulo}\n\n${mensaje}`));
    }
    return new Promise((resolver) => {
        Alert.alert(titulo, mensaje, [
            { text: 'Cancelar', style: 'cancel', onPress: () => resolver(false) },
            { text: textoAccion, style: 'destructive', onPress: () => resolver(true) },
        ], { cancelable: true, onDismiss: () => resolver(false) });
    });
}
