import { StyleSheet } from 'react-native';
import { colores } from '@/theme/colores';

export const estilosLoteFile = StyleSheet.create({
  fila: {
    backgroundColor: colores.blanco,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colores.borde,
    marginBottom: 16,
    overflow: 'hidden',
  },
  contenedorFoto: {
    width: '100%',
    height: 170,
    backgroundColor: '#ece7de',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  foto: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  sinFotoTexto: {
    fontSize: 13,
    color: colores.textoSuave,
    marginTop: 4,
  },
  placeholderIcono: {
    fontSize: 28,
    color: colores.doradoTexto,
  },
  badgeEstado: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: colores.blanco,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colores.borde,
  },
  badgeTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1b6b3a',
  },
  cuerpo: {
    padding: 14,
  },
  titulo: {
    fontSize: 16,
    fontWeight: '700',
    color: colores.texto,
    marginBottom: 10,
  },
  filaPrecio: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colores.borde,
    marginBottom: 8,
  },
  etiquetaPrecio: {
    fontSize: 11,
    color: colores.textoSuave,
    marginBottom: 2,
  },
  precio: {
    fontSize: 18,
    fontWeight: '700',
    color: colores.texto,
  },
  detalle: {
    fontSize: 12,
    color: colores.textoSuave,
  },
});