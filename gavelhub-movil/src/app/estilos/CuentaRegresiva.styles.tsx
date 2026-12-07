import { StyleSheet } from 'react-native';
import { colores } from '@/theme/colores';

export const estilosCuentaRegresiva = StyleSheet.create({
  texto: { fontSize: 14, fontWeight: '600', color: colores.doradoTexto, fontVariant: ['tabular-nums'] },
  urgente: { color: colores.rojo },
});