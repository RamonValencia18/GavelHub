import { calcularTiempoRestante, esUrgente, formatearTiempoRestante } from '@/app/utils/reglasLote';
import { useAhora } from '@/hooks/useAhora';
import {estilosCuentaRegresiva} from '@/app/estilos/CuentaRegresiva.styles';
import { Text } from 'react-native';

export function CuentaRegresiva({cierre}: {cierre: string}) {
    const tiempo = calcularTiempoRestante(cierre, useAhora());
    const urgente = esUrgente(tiempo);
    const texto = tiempo.finalizado
        ? 'Cerrando subasta'
        : `Cierra en ${formatearTiempoRestante(tiempo)}`;

    return(
        <Text
            style={[estilosCuentaRegresiva.texto, urgente && estilosCuentaRegresiva.urgente]}
            accessibilityLiveRegion={urgente ? 'polite' : 'none'}
        >
            {texto}
        </Text>
    )
}