import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Inbox, RefreshCw, WifiOff } from 'lucide-react-native';
import { colores } from '@/theme/colores';
import { estilosEstadoPantalla as estilos } from '@/estilos/EstadoPantalla.styles';

interface EstadoPantallaProps {
    tipo: 'cargando' | 'error' | 'vacio';
    titulo?: string;
    mensaje?: string;
    textoBoton?: string;
    onPressBoton?: () => void;
}

export function EstadoPantalla({ tipo, titulo, mensaje, textoBoton, onPressBoton }: EstadoPantallaProps) {
    return (
        <View style={estilos.contenedor}>
            {tipo === 'cargando' ? (
                <ActivityIndicator size="large" color={colores.dorado} />
            ) : (
                <View style={[estilos.icono, tipo === 'error' && estilos.iconoError]}>
                    {tipo === 'error'
                        ? <WifiOff size={26} color={colores.rojo} />
                        : <Inbox size={26} color={colores.doradoTexto} />}
                </View>
            )}
            {titulo && <Text style={estilos.titulo}>{titulo}</Text>}
            {mensaje && <Text style={estilos.mensaje}>{mensaje}</Text>}
            {textoBoton && onPressBoton && (
                <Pressable
                    style={({ pressed }) => [estilos.boton, pressed && { opacity: 0.85 }]}
                    onPress={onPressBoton}
                    accessibilityRole="button"
                >
                    <RefreshCw size={16} color={colores.blanco} strokeWidth={2.4} />
                    <Text style={estilos.textoBoton}>{textoBoton}</Text>
                </Pressable>
            )}
        </View>
    );
}
