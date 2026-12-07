import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import type { Lote } from '@/dominio/lote';
import { formatearMoneda, resumenOfertas, tituloLote } from '@/app/utils/reglasLote';
import { CuentaRegresiva } from './CuentaRegresiva';
import { estilosLoteFile } from '@/app/estilos/LoteFile.styles';

export function LoteFila({ lote }: { lote: Lote }) {
  const { ofertaMayor, totalOfertas } = resumenOfertas(lote);
  const foto = lote.mediaList?.[0]?.url;

  return (
    <Link href={{ pathname: '/lote/[id]', params: { id: lote.id } }} asChild>
      <Pressable style={({ pressed }) => [estilosLoteFile.fila, pressed && { opacity: 0.85 }]}>
        {foto ? <Image source={{ uri: foto }} style={estilosLoteFile.foto} /> : <View style={estilosLoteFile.foto} />}
        <View style={estilosLoteFile.cuerpo}>
          <Text style={estilosLoteFile.titulo} numberOfLines={2}>{tituloLote(lote.descripcion)}</Text>
          <Text style={estilosLoteFile.precio}>
            {formatearMoneda(ofertaMayor ?? lote.precioSalida)}
            <Text style={estilosLoteFile.detalle}>  {ofertaMayor !== undefined ? `${totalOfertas} ofertas` : 'precio de salida'}</Text>
          </Text>
          {lote.estado === 'ABIERTO' && <CuentaRegresiva cierre={lote.fechaHoraCierre} />}
        </View>
      </Pressable>
    </Link>
  );
}
