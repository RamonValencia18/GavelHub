import { Image, Pressable, Text, View } from 'react-native';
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
      <Pressable style={({ pressed }) => [estilosLoteFile.fila, pressed && { opacity: 0.9 }]}>
        <View style={estilosLoteFile.contenedorFoto}>
          {foto ? (
            <Image source={{ uri: foto }} style={estilosLoteFile.foto} />
          ) : (
            <>
              <Text style={estilosLoteFile.placeholderIcono}>⚖</Text>
              <Text style={estilosLoteFile.sinFotoTexto}>Sin fotografía</Text>
            </>
          )}
          <View style={estilosLoteFile.badgeEstado}>
            <Text style={estilosLoteFile.badgeTexto}>
              {lote.estado === 'ABIERTO' ? '● En curso' : lote.estado}
            </Text>
          </View>
        </View>

        <View style={estilosLoteFile.cuerpo}>
          <Text style={estilosLoteFile.titulo} numberOfLines={2}>
            {tituloLote(lote.descripcion)}
          </Text>

          <View style={estilosLoteFile.filaPrecio}>
            <View>
              <Text style={estilosLoteFile.etiquetaPrecio}>
                {ofertaMayor !== undefined ? 'Oferta actual' : 'Precio de salida'}
              </Text>
              <Text style={estilosLoteFile.precio}>
                {formatearMoneda(ofertaMayor ?? lote.precioSalida)}
              </Text>
            </View>
            <Text style={estilosLoteFile.detalle}>{totalOfertas} ofertas</Text>
          </View>

          {lote.estado === 'ABIERTO' && <CuentaRegresiva cierre={lote.fechaHoraCierre} />}
        </View>
      </Pressable>
    </Link>
  );
}