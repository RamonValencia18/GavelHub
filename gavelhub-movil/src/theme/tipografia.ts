import { Platform } from 'react-native';

// Serif del sistema para títulos, igual que el portal usa una serif en los encabezados
export const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });
