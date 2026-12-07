import React, { useState } from 'react';
import {
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { loginService } from '@/api/auth.service';

export default function LoginPantalla() {
    const router = useRouter();
    const [correo, setCorreo] = useState('');
    const [contrasena, setContrasena] = useState('');
    const [cargando, setCargando] = useState(false);

    const manejarInicioSesion = async () => {
        if (!correo.trim() || !contrasena.trim()) {
            Alert.alert('Campos requeridos', 'Por favor ingresa tu correo y contraseña.');
            return;
        }

        try {
            setCargando(true);
            const resultado = await loginService({ correo, contrasena });

            // TODO: Guardar resultado.token en SecureStore o AsyncStorage
            // await SecureStore.setItemAsync('gavelhub_token', resultado.token);

            // Redirigir a la pantalla principal
            router.replace('/catalogo');
        } catch (error: any) {
            // Como auth.service.ts ya procesa los errores y lanza un Error con mensaje claro,
            // leemos directamente error.message
            const mensaje = error?.message || 'Error al iniciar sesión. Revisa tus credenciales.';
            Alert.alert('Error de Inicio de Sesión', mensaje);
        } finally {
            setCargando(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={estilos.contenedor}
        >
            <View style={estilos.tarjeta}>
                <Text style={estilos.titulo}>GavelHub</Text>
                <Text style={estilos.subtitulo}>Iniciar Sesión</Text>

                <TextInput
                    style={estilos.input}
                    placeholder="Correo electrónico"
                    placeholderTextColor="#888"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={correo}
                    onChangeText={setCorreo}
                />

                <TextInput
                    style={estilos.input}
                    placeholder="Contraseña"
                    placeholderTextColor="#888"
                    secureTextEntry
                    value={contrasena}
                    onChangeText={setContrasena}
                />

                <TouchableOpacity
                    style={estilos.boton}
                    onPress={manejarInicioSesion}
                    disabled={cargando}
                >
                    {cargando ? (
                        <ActivityIndicator color="#FFF" />
                    ) : (
                        <Text style={estilos.textoBoton}>Ingresar</Text>
                    )}
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}

const estilos = StyleSheet.create({
    contenedor: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F5F5F5',
        padding: 20,
    },
    tarjeta: {
        width: '100%',
        maxWidth: 400,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    titulo: {
        fontSize: 28,
        fontWeight: 'bold',
        textAlign: 'center',
        color: '#111827',
        marginBottom: 4,
    },
    subtitulo: {
        fontSize: 16,
        textAlign: 'center',
        color: '#6B7280',
        marginBottom: 24,
    },
    input: {
        height: 48,
        borderColor: '#D1D5DB',
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        fontSize: 16,
        marginBottom: 16,
        backgroundColor: '#FAFAFA',
    },
    boton: {
        height: 48,
        backgroundColor: '#1D4ED8',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 8,
    },
    textoBoton: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});