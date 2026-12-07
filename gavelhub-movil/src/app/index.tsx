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
  const [errorTexto, setErrorTexto] = useState<string | null>(null);

  const mostrarAlerta = (titulo: string, mensaje: string) => {
    if (Platform.OS === 'web') {
      window.alert(`${titulo}: ${mensaje}`);
    } else {
      Alert.alert(titulo, mensaje);
    }
  };

  const manejarInicioSesion = async () => {
    setErrorTexto(null);

    if (!correo.trim() || !contrasena.trim()) {
      const msg = 'Por favor ingresa tu correo y contraseña.';
      setErrorTexto(msg);
      mostrarAlerta('Campos requeridos', msg);
      return;
    }

    try {
      setCargando(true);
      const resultado = await loginService({ correo, contrasena });

      // TODO: Guardar resultado.token en SecureStore o AsyncStorage
      // await SecureStore.setItemAsync('gavelhub_token', resultado.token);

      router.replace('/catalogo' as any);
    } catch (error: any) {
      const mensaje = error?.message || 'Error al iniciar sesión. Revisa tus credenciales.';
      setErrorTexto(mensaje);
      mostrarAlerta('Error de Inicio de Sesión', mensaje);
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

        {errorTexto && (
          <View style={estilos.cajaError}>
            <Text style={estilos.textoError}>{errorTexto}</Text>
          </View>
        )}

        <TextInput
          style={estilos.input}
          placeholder="Correo electrónico"
          placeholderTextColor="#888"
          keyboardType="email-address"
          autoCapitalize="none"
          value={correo}
          onChangeText={(texto) => {
            setCorreo(texto);
            if (errorTexto) setErrorTexto(null);
          }}
        />

        <TextInput
          style={estilos.input}
          placeholder="Contraseña"
          placeholderTextColor="#888"
          secureTextEntry
          value={contrasena}
          onChangeText={(texto) => {
            setContrasena(texto);
            if (errorTexto) setErrorTexto(null);
          }}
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
    marginBottom: 20,
  },
  cajaError: {
    backgroundColor: '#FEE2E2',
    borderColor: '#EF4444',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  textoError: {
    color: '#991B1B',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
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