import { Image, Pressable, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { CalendarClock, ImageOff, TrendingUp } from 'lucide-react-native';
import type { Lote } from '@/dominio/lote';
import { formatearFecha, formatearMoneda, resumenOfertas, tituloLote } from '@/dominio/reglasLote';
import { CuentaRegresiva } from './CuentaRegresiva';
import { colores } from '@/theme/colores';
import { estilosLoteFila as estilos } from '@/estilos/LoteFila.styles';

export function LoteFila({ lote }: { lote: Lote }) {
    const { ofertaMayor, totalOfertas } = resumenOfertas(lote);
    const foto = lote.mediaList?.[0]?.url;
    const enCurso = lote.estado === 'ABIERTO';
    const titulo = tituloLote(lote.descripcion);
    const monto = ofertaMayor ?? lote.precioSalida;

    return (
        <Link href={{ pathname: '/lote/[id]', params: { id: lote.id } }} asChild>
            <Pressable
                style={({ pressed }) => [estilos.tarjeta, pressed && estilos.tarjetaPresionada]}
                accessibilityRole="button"
                accessibilityLabel={`${titulo}, ${formatearMoneda(monto)}`}
            >
                <View style={estilos.media}>
                    {foto ? (
                        <Image source={{ uri: foto }} style={estilos.foto} />
                    ) : (
                        <View style={estilos.sinFoto}>
                            <ImageOff size={28} color={colores.textoSuave} />
                            <Text style={estilos.sinFotoTexto}>Sin fotografía</Text>
                        </View>
                    )}
                    <View style={[estilos.badge, !enCurso && estilos.badgeProximo]}>
                        {enCurso && <View style={estilos.punto} />}
                        <Text style={[estilos.badgeTexto, !enCurso && estilos.badgeTextoProximo]}>
                            {enCurso ? 'En curso' : 'Abre pronto'}
                        </Text>
                    </View>
                </View>

                <View style={estilos.cuerpo}>
                    <Text style={estilos.titulo} numberOfLines={2}>{titulo}</Text>

                    <View style={estilos.filaPrecio}>
                        <View>
                            <Text style={estilos.etiqueta}>{ofertaMayor !== undefined ? 'Oferta actual' : 'Precio de salida'}</Text>
                            <Text style={[estilos.precio, ofertaMayor !== undefined && estilos.precioOro]}>{formatearMoneda(monto)}</Text>
                        </View>
                        {enCurso && totalOfertas > 0 && (
                            <View style={estilos.postores}>
                                <TrendingUp size={14} color={colores.textoSuave} />
                                <Text style={estilos.postoresTexto}>
                                    {totalOfertas} {totalOfertas === 1 ? 'oferta' : 'ofertas'}
                                </Text>
                            </View>
                        )}
                    </View>

                    <View style={estilos.pie}>
                        {enCurso ? (
                            <CuentaRegresiva cierre={lote.fechaHoraCierre} />
                        ) : (
                            <View style={estilos.abre}>
                                <CalendarClock size={16} color={colores.textoSuave} />
                                <Text style={estilos.abreTexto}>Abre el {formatearFecha(lote.fechaHoraApertura)}</Text>
                            </View>
                        )}
                    </View>
                </View>
            </Pressable>
        </Link>
    );
}
