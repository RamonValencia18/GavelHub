import { StyleSheet } from 'react-native';
import { colores } from '@/theme/colores';

export const estilosCuentaRegresiva = StyleSheet.create({
    fila: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    pastilla: {
        alignSelf: 'flex-start',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: colores.doradoFondo,
    },
    pastillaUrgente: { backgroundColor: colores.rojoFondo },
    texto: { fontSize: 14, fontWeight: '700', color: colores.doradoTexto, fontVariant: ['tabular-nums'] },
    urgente: { color: colores.rojo },
});
