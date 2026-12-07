import { StyleSheet } from 'react-native';
import { colores } from '@/theme/colores';
import { serif } from '@/theme/tipografia';

export const estilosEstadoPantalla = StyleSheet.create({
    contenedor: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        paddingHorizontal: 32,
        paddingVertical: 48,
    },
    icono: {
        width: 60,
        height: 60,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colores.doradoFondo,
        marginBottom: 6,
    },
    iconoError: { backgroundColor: colores.rojoFondo },
    titulo: {
        fontFamily: serif,
        fontSize: 20,
        fontWeight: '700',
        color: colores.navy,
        textAlign: 'center',
    },
    mensaje: { fontSize: 15, lineHeight: 21, color: colores.textoSuave, textAlign: 'center' },
    boton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 10,
        minHeight: 48,
        paddingHorizontal: 22,
        borderRadius: 14,
        backgroundColor: colores.navy,
    },
    textoBoton: { color: colores.blanco, fontSize: 16, fontWeight: '700' },
});
