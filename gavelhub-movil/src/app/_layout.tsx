import { useEffect } from 'react';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { registrarAlExpirar } from '@/api/sesion';
import { avisar } from '@/componentes/dialogos';
import { colores } from '@/theme/colores';

export default function RootLayout() {
    useEffect(() => registrarAlExpirar(() => {
        router.replace('/');
        avisar('Sesión expirada', 'Vuelve a iniciar sesión para continuar.');
    }), []);

    return (
        <SafeAreaProvider>
            <StatusBar style="light" />
            <Stack
                screenOptions={{
                    headerStyle: { backgroundColor: colores.navy },
                    headerTintColor: colores.blanco,
                    headerTitleStyle: { fontWeight: '700' },
                    headerShadowVisible: false,
                    contentStyle: { backgroundColor: colores.crema },
                }}
            >
                <Stack.Screen name="index" options={{ headerShown: false }} />
                <Stack.Screen name="catalogo" options={{ headerShown: false }} />
                <Stack.Screen name="lote/[id]" options={{ title: 'Detalle del lote', headerBackTitle: 'Catálogo' }} />
            </Stack>
        </SafeAreaProvider>
    );
}
