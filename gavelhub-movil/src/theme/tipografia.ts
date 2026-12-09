import { Platform } from 'react-native';

// Serif del sistema para títulos
export const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });
