import { Text, View } from 'react-native';
import { Clock } from 'lucide-react-native';
import { calcularTiempoRestante, esUrgente, formatearTiempoRestante } from '@/dominio/reglasLote';
import { useAhora } from '@/hooks/useAhora';
import { colores } from '@/theme/colores';
import { estilosCuentaRegresiva } from '@/estilos/CuentaRegresiva.styles';

interface Props {
    cierre: string;
    variante?: 'linea' | 'pastilla';
}

export function CuentaRegresiva({ cierre, variante = 'linea' }: Props) {
    const tiempo = calcularTiempoRestante(cierre, useAhora());
    const urgente = esUrgente(tiempo);
    const texto = tiempo.finalizado ? 'Cerrando subasta' : `Cierra en ${formatearTiempoRestante(tiempo)}`;
    const color = urgente ? colores.rojo : colores.doradoTexto;

    return (
        <View
            style={[
                estilosCuentaRegresiva.fila,
                variante === 'pastilla' && estilosCuentaRegresiva.pastilla,
                variante === 'pastilla' && urgente && estilosCuentaRegresiva.pastillaUrgente,
            ]}
            accessibilityLiveRegion={urgente ? 'polite' : 'none'}
        >
            <Clock size={16} color={color} strokeWidth={2.2} />
            <Text style={[estilosCuentaRegresiva.texto, urgente && estilosCuentaRegresiva.urgente]}>{texto}</Text>
        </View>
    );
}
