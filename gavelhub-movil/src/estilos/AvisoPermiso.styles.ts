import { StyleSheet } from 'react-native';
import { colores } from '@/theme/colores';

export const estilosAvisoPermiso = StyleSheet.create({
    caja: {
        flexDirection: 'row',
        gap: 12,
        padding: 14,
        marginBottom: 16,
        borderRadius: 16,
        backgroundColor: colores.doradoFondo,
        borderWidth: 1,
        borderColor: colores.doradoClaro,
    },
    icono: {
        width: 34,
        height: 34,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colores.blanco,
    },
    texto: { flex: 1 },
    titulo: { fontSize: 15, fontWeight: '800', color: colores.texto },
    mensaje: { marginTop: 4, fontSize: 13, lineHeight: 19, color: colores.textoSuave },
    boton: {
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 10,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: colores.navy,
    },
    botonTexto: { fontSize: 13, fontWeight: '700', color: colores.blanco },
});
