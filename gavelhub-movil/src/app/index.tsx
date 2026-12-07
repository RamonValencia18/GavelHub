import { type ComponentRef, useRef, useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowRight, Eye, EyeOff, Gavel, LockKeyhole, Mail, TriangleExclamationPoint } from 'lucide-react-native';
import { loginService } from '@/api/auth.service';
import { vibracion } from '@/capacidades/vibracion';
import { colores } from '@/theme/colores';
import { estilosLogin as estilos } from '@/estilos/Login.styles';

type Campo = 'correo' | 'contrasena' | null;

export default function LoginPantalla() {
    const router = useRouter();
    const { top, bottom } = useSafeAreaInsets();
    const refContrasena = useRef<ComponentRef<typeof TextInput>>(null);

    const [correo, setCorreo] = useState('');
    const [contrasena, setContrasena] = useState('');
    const [verContrasena, setVerContrasena] = useState(false);
    const [enfocado, setEnfocado] = useState<Campo>(null);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const manejarInicioSesion = async () => {
        if (!correo.trim() || !contrasena.trim()) {
            setError('Escribe tu correo y tu contraseña.');
            void vibracion.error();
            return;
        }

        try {
            setCargando(true);
            setError(null);
            await loginService({ correo, contrasena });

            // TODO: Guardar el token en SecureStore para no perder la sesión al cerrar la app

            void vibracion.exito();
            router.replace('/catalogo');
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'No se pudo iniciar sesión. Intenta de nuevo.');
            void vibracion.error();
        } finally {
            setCargando(false);
        }
    };

    const limpiarError = () => error && setError(null);
    const colorIcono = (campo: Campo) => (enfocado === campo ? colores.dorado : colores.textoSuave);

    return (
        <KeyboardAvoidingView style={estilos.pantalla} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <StatusBar style="light" />
            <View style={estilos.halo} />
            <ScrollView
                contentContainerStyle={[estilos.scroll, { paddingTop: top + 40, paddingBottom: bottom + 24 }]}
                keyboardShouldPersistTaps="handled"
            >
                <View style={estilos.marca}>
                    <View style={estilos.logo}>
                        <Gavel size={30} color={colores.navy} strokeWidth={2.2} />
                    </View>
                    <Text style={estilos.nombre}>GavelHub</Text>
                    <View style={estilos.separador} />
                    <Text style={estilos.lema}>Sigue y oferta en las subastas desde tu teléfono</Text>
                </View>

                <View style={estilos.tarjeta}>
                    <Text style={estilos.titulo}>Bienvenido de nuevo</Text>
                    <Text style={estilos.subtitulo}>Inicia sesión con tu cuenta de participante</Text>

                    {error && (
                        <View style={estilos.alerta} accessibilityRole="alert" accessibilityLiveRegion="polite">
                            <TriangleExclamationPoint size={18} color={colores.rojo} />
                            <Text style={estilos.alertaTexto}>{error}</Text>
                        </View>
                    )}

                    <Text style={estilos.etiqueta}>Correo electrónico</Text>
                    <View style={[estilos.campo, enfocado === 'correo' && estilos.campoEnfocado]}>
                        <Mail size={20} color={colorIcono('correo')} />
                        <TextInput
                            style={estilos.input}
                            placeholder="nombre@correo.com"
                            placeholderTextColor="#9aa1ab"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoComplete="email"
                            textContentType="emailAddress"
                            returnKeyType="next"
                            value={correo}
                            onChangeText={(t) => { setCorreo(t); limpiarError(); }}
                            onFocus={() => setEnfocado('correo')}
                            onBlur={() => setEnfocado(null)}
                            onSubmitEditing={() => refContrasena.current?.focus()}
                            editable={!cargando}
                            accessibilityLabel="Correo electrónico"
                        />
                    </View>

                    <Text style={estilos.etiqueta}>Contraseña</Text>
                    <View style={[estilos.campo, enfocado === 'contrasena' && estilos.campoEnfocado]}>
                        <LockKeyhole size={20} color={colorIcono('contrasena')} />
                        <TextInput
                            ref={refContrasena}
                            style={estilos.input}
                            placeholder="Tu contraseña"
                            placeholderTextColor="#9aa1ab"
                            secureTextEntry={!verContrasena}
                            autoCapitalize="none"
                            autoComplete="password"
                            textContentType="password"
                            returnKeyType="go"
                            value={contrasena}
                            onChangeText={(t) => { setContrasena(t); limpiarError(); }}
                            onFocus={() => setEnfocado('contrasena')}
                            onBlur={() => setEnfocado(null)}
                            onSubmitEditing={() => void manejarInicioSesion()}
                            editable={!cargando}
                            accessibilityLabel="Contraseña"
                        />
                        <Pressable
                            onPress={() => { setVerContrasena((v) => !v); void vibracion.seleccion(); }}
                            style={estilos.botonOjo}
                            hitSlop={10}
                            accessibilityRole="button"
                            accessibilityLabel={verContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                        >
                            {verContrasena
                                ? <EyeOff size={20} color={colores.textoSuave} />
                                : <Eye size={20} color={colores.textoSuave} />}
                        </Pressable>
                    </View>

                    <Pressable
                        style={({ pressed }) => [estilos.boton, pressed && estilos.botonPresionado, cargando && estilos.botonDeshabilitado]}
                        onPress={() => void manejarInicioSesion()}
                        disabled={cargando}
                        accessibilityRole="button"
                        accessibilityState={{ disabled: cargando, busy: cargando }}
                    >
                        {cargando ? (
                            <ActivityIndicator color={colores.navy} />
                        ) : (
                            <>
                                <Text style={estilos.botonTexto}>Entrar</Text>
                                <ArrowRight size={20} color={colores.navy} strokeWidth={2.4} />
                            </>
                        )}
                    </Pressable>
                </View>

                <Text style={estilos.pie}>¿Aún no tienes cuenta? Regístrate en el portal web de GavelHub.</Text>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}
