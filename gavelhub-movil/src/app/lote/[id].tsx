import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useLote } from '@/hooks/useLote';
import { useAhora } from '@/hooks/useAhora';
import { EstadoPantalla } from '@/componentes/EstadoPantalla';
import { CuentaRegresiva } from '@/componentes/CuentaRegresiva';
import { realizarOferta } from '@/api/oferta.service';
import { mensajeDeError } from '@/api/cliente';
import {
    formatearMoneda,
    resumenOfertas,
    tituloLote,
} from '@/app/utils/reglasLote';
import { colores } from '@/theme/colores';

export default function DetalleLoteScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { lote, cargando, error, recargar } = useLote(id);
    const ahora = useAhora();
    const [fotoActiva, setFotoActiva] = useState(0);
    const [montoPuja, setMontoPuja] = useState('');
    const [enviando, setEnviando] = useState(false);

    if (cargando && !lote) {
        return <EstadoPantalla tipo="cargando" titulo="Cargando ofertas del lote..." />;
    }

    if (error && !lote) {
        return (
            <EstadoPantalla
                tipo="error"
                titulo="No se pudo cargar el lote"
                mensaje={error}
                textoBoton="Reintentar"
                onPressBoton={() => void recargar()}
            />
        );
    }

    if (!lote) {
        return <EstadoPantalla tipo="vacio" titulo="Lote no encontrado" />;
    }

    const tiempoRestante = new Date(lote.fechaHoraCierre).getTime() - ahora;
    const puedeOfertar = lote.estado === 'ABIERTO' && tiempoRestante > 0;

    const { ofertaMayor, totalOfertas } = resumenOfertas(lote);
    const baseActual = ofertaMayor ?? lote.precioSalida;
    const sugerido = baseActual + (lote.incrementoMinimo ?? 500);

    const ofertasLista = [...(lote.ofertas ?? [])].sort(
        (a, b) => b.cantidad - a.cantidad
    );
    const fotos = lote.mediaList ?? [];
    const imagenSeleccionada = fotos[fotoActiva] ?? fotos[0];

    const handleOfertar = async () => {
        if (new Date(lote.fechaHoraCierre).getTime() <= Date.now()) {
            Alert.alert('Subasta cerrando', 'El tiempo para ofertar en este lote ha terminado.');
            return;
        }

        const valor = Number(montoPuja || sugerido);
        if (!Number.isFinite(valor) || valor <= 0) {
            Alert.alert('Monto inválido', 'Ingresa una cantidad numérica válida.');
            return;
        }

        try {
            setEnviando(true);
            await realizarOferta(lote.id, valor);
            setMontoPuja('');
            await recargar();
            Alert.alert('Oferta registrada', `Tu puja por ${formatearMoneda(valor)} fue aceptada.`);
        } catch (err) {
            Alert.alert('No se pudo ofertar', mensajeDeError(err));
        } finally {
            setEnviando(false);
        }
    };

    return (
        <ScrollView style={styles.contenedor} contentContainerStyle={styles.scrollContenido}>
            <View style={styles.cabeceraLote}>
                {imagenSeleccionada && (
                    <View style={styles.galeriaBloque}>
                        <Image source={{ uri: imagenSeleccionada.url }} style={styles.fotoPrincipal} />
                        {fotos.length > 1 && (
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.miniaturasFila}>
                                {fotos.map((item, idx) => (
                                    <Pressable
                                        key={item.id}
                                        onPress={() => setFotoActiva(idx)}
                                        style={[
                                            styles.miniaturaCaja,
                                            idx === fotoActiva && styles.miniaturaActiva,
                                        ]}
                                    >
                                        <Image source={{ uri: item.url }} style={styles.miniaturaImg} />
                                        {!!item.descripcion && (
                                            <Text style={styles.miniaturaLabel} numberOfLines={1}>
                                                {item.descripcion}
                                            </Text>
                                        )}
                                    </Pressable>
                                ))}
                            </ScrollView>
                        )}
                    </View>
                )}

                <Text style={styles.titulo}>{tituloLote(lote.descripcion)}</Text>

                <View style={styles.filaMetricas}>
                    <View style={styles.cajaMetrica}>
                        <Text style={styles.labelMetrica}>OFERTA ACTUAL</Text>
                        <Text style={styles.valorOro}>{formatearMoneda(baseActual)}</Text>
                    </View>
                    <View style={styles.cajaMetrica}>
                        <Text style={styles.labelMetrica}>TOTAL PUJAS</Text>
                        <Text style={styles.valorNavy}>{totalOfertas}</Text>
                    </View>
                </View>

                {lote.estado === 'ABIERTO' && (
                    <CuentaRegresiva cierre={lote.fechaHoraCierre} />
                )}
            </View>

            {puedeOfertar ? (
                <View style={styles.consolaPuja}>
                    <Text style={styles.labelPuja}>
                        REALIZAR OFERTA (Mínimo sugerido: {formatearMoneda(sugerido)})
                    </Text>
                    <View style={styles.filaInputPuja}>
                        <TextInput
                            style={styles.inputPuja}
                            keyboardType="numeric"
                            placeholder={String(sugerido)}
                            placeholderTextColor={colores.textoSuave}
                            value={montoPuja}
                            onChangeText={setMontoPuja}
                            editable={!enviando}
                        />
                        <Pressable
                            style={({ pressed }) => [
                                styles.botonOfertar,
                                (pressed || enviando) && { opacity: 0.8 },
                            ]}
                            onPress={() => void handleOfertar()}
                            disabled={enviando}
                        >
                            {enviando ? (
                                <ActivityIndicator color={colores.blanco} />
                            ) : (
                                <Text style={styles.textoBotonOfertar}>Ofertar</Text>
                            )}
                        </Pressable>
                    </View>
                </View>
            ) : (
                <View style={styles.avisoCerrado}>
                    <Text style={styles.textoAvisoCerrado}>
                        La recepción de ofertas para este lote ha finalizado.
                    </Text>
                </View>
            )}

            <Text style={styles.seccionTitulo}>Historial de Ofertas en Vivo</Text>

            {ofertasLista.length === 0 ? (
                <Text style={styles.vacioTexto}>
                    Aún no hay ofertas registradas para este lote.
                </Text>
            ) : (
                ofertasLista.map((item, index) => (
                    <View
                        key={item.id}
                        style={[
                            styles.tarjetaOferta,
                            index === 0 && styles.tarjetaOfertaLider,
                        ]}
                    >
                        <View style={styles.filaEntre}>
                            <Text style={styles.monto}>{formatearMoneda(item.cantidad)}</Text>
                            <Text style={styles.estadoBadge}>
                                {index === 0 ? 'OFERTA LÍDER' : item.estado}
                            </Text>
                        </View>
                        <Text style={styles.meta}>
                            Postor #{item.usuarioId.slice(0, 6)}
                        </Text>
                    </View>
                ))
            )}
        </ScrollView>
    );
}
const styles = StyleSheet.create({
    contenedor: {
        flex: 1,
        backgroundColor: colores.crema,
    },
    scrollContenido: {
        padding: 14,
        paddingBottom: 28,
    },
    cabeceraLote: {
        backgroundColor: colores.blanco,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: colores.borde,
        padding: 14,
        marginBottom: 14,
    },
    galeriaBloque: {
        marginBottom: 12,
    },
    fotoPrincipal: {
        width: '100%',
        height: 200,
        borderRadius: 10,
        backgroundColor: '#ece7de',
        resizeMode: 'cover',
    },
    miniaturasFila: {
        marginTop: 8,
    },
    miniaturaCaja: {
        width: 72,
        marginRight: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colores.borde,
        padding: 4,
        alignItems: 'center',
        backgroundColor: colores.crema,
    },
    miniaturaActiva: {
        borderColor: colores.dorado,
        borderWidth: 2,
    },
    miniaturaImg: {
        width: 60,
        height: 44,
        borderRadius: 6,
        resizeMode: 'cover',
    },
    miniaturaLabel: {
        fontSize: 10,
        color: colores.textoSuave,
        marginTop: 3,
    },
    titulo: {
        fontSize: 18,
        fontWeight: '700',
        color: colores.texto,
        marginBottom: 12,
    },
    filaMetricas: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 10,
    },
    cajaMetrica: {
        flex: 1,
        backgroundColor: colores.crema,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colores.borde,
        padding: 10,
    },
    labelMetrica: {
        fontSize: 10,
        fontWeight: '700',
        color: colores.textoSuave,
        marginBottom: 2,
    },
    valorOro: {
        fontSize: 16,
        fontWeight: '700',
        color: colores.doradoTexto,
    },
    valorNavy: {
        fontSize: 16,
        fontWeight: '700',
        color: colores.navy,
    },
    consolaPuja: {
        backgroundColor: colores.blanco,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: colores.dorado,
        padding: 14,
        marginBottom: 16,
    },
    labelPuja: {
        fontSize: 11,
        fontWeight: '700',
        color: colores.textoSuave,
        marginBottom: 8,
    },
    filaInputPuja: {
        flexDirection: 'row',
        gap: 10,
    },
    inputPuja: {
        flex: 1,
        backgroundColor: colores.crema,
        borderWidth: 1,
        borderColor: colores.borde,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 16,
        fontWeight: '700',
        color: colores.texto,
    },
    botonOfertar: {
        backgroundColor: colores.navy,
        borderRadius: 10,
        paddingHorizontal: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    textoBotonOfertar: {
        color: colores.blanco,
        fontSize: 15,
        fontWeight: '700',
    },
    avisoCerrado: {
        backgroundColor: '#f3efe6',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colores.borde,
        padding: 12,
        marginBottom: 16,
        alignItems: 'center',
    },
    textoAvisoCerrado: {
        fontSize: 13,
        fontWeight: '600',
        color: colores.textoSuave,
    },
    seccionTitulo: {
        fontSize: 13,
        fontWeight: '700',
        color: colores.textoSuave,
        marginBottom: 8,
        textTransform: 'uppercase',
    },
    tarjetaOferta: {
        backgroundColor: colores.blanco,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colores.borde,
        padding: 14,
        marginBottom: 8,
    },
    tarjetaOfertaLider: {
        borderColor: colores.dorado,
        backgroundColor: '#fefcf7',
    },
    filaEntre: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 4,
    },
    monto: {
        fontSize: 17,
        fontWeight: '700',
        color: colores.texto,
    },
    estadoBadge: {
        fontSize: 11,
        fontWeight: '700',
        color: colores.doradoTexto,
    },
    meta: {
        fontSize: 12,
        color: colores.textoSuave,
    },
    vacioTexto: {
        textAlign: 'center',
        color: colores.textoSuave,
        marginTop: 20,
        fontSize: 13,
    },
});