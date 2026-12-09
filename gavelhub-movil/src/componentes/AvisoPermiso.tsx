import { Pressable, Text, View } from 'react-native';
import { BellOff, Settings } from 'lucide-react-native';
import type { EstadoAvisos } from '@/capacidades/notificaciones';
import { colores } from '@/theme/colores';
import { estilosAvisoPermiso as styles } from '@/estilos/AvisoPermiso.styles';

interface Props {
    estado: EstadoAvisos | null;
    onAbrirAjustes: () => void;
}

export function AvisoPermiso({ estado, onAbrirAjustes }: Props) {
    if (estado !== 'negado' && estado !== 'no-disponible') return null;
    const negado = estado === 'negado';

    return (
        <View style={styles.caja} accessibilityRole="alert">
            <View style={styles.icono}>
                <BellOff size={18} color={colores.doradoTexto} />
            </View>
            <View style={styles.texto}>
                <Text style={styles.titulo}>
                    {negado ? 'Avisos de ofertas desactivados' : 'Este aparato no admite notificaciones'}
                </Text>
                <Text style={styles.mensaje}>
                    {negado
                        ? 'Activa las notificaciones para saber cuándo superan tu oferta. Mientras tanto el catálogo se actualiza cada 15 segundos y el detalle te avisa dentro de la app.'
                        : 'El catálogo se actualiza cada 15 segundos y el detalle te avisa dentro de la app cuando pierdes el primer lugar.'}
                </Text>
                {negado && (
                    <Pressable
                        onPress={onAbrirAjustes}
                        style={({ pressed }) => [styles.boton, pressed && { opacity: 0.8 }]}
                        accessibilityRole="button"
                    >
                        <Settings size={16} color={colores.blanco} />
                        <Text style={styles.botonTexto}>Abrir ajustes</Text>
                    </Pressable>
                )}
            </View>
        </View>
    );
}
