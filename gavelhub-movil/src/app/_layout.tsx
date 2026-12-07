import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colores } from '@/theme/colores';

export default function RootLayout() {
    return (
        <SafeAreaProvider>
            <StatusBar style="light" />
            <Stack
                screenOptions={{
                    headerStyle: { backgroundColor: colores.navy },
                    headerTintColor: colores.blanco,
                    headerTitleStyle: { fontWeight: '700' },
                    contentStyle: { backgroundColor: colores.crema },
                }}
            >
                <Stack.Screen name="index" options={{ title: 'Subastas en Vivo' }} />
                <Stack.Screen name="lote/[id]" options={{ title: 'Ofertas del Lote' }} />
            </Stack>
        </SafeAreaProvider>
    );
}