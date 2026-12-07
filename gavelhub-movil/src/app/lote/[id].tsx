import { useState } from 'react';
import { FlatList, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useLote } from '@/hooks/useLote';
import { EstadoPantalla } from '@/componentes/EstadoPantalla';
import { CuentaRegresiva } from '@/componentes/CuentaRegresiva';
import {
    formatearMoneda,
    resumenOfertas,
    tituloLote,
} from '@/app/utils/reglasLote';
import { colores } from '@/theme/colores';

export default function DetalleLoteScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { lote, cargando, error, recargar } = useLote(id);
    const [fotoActiva, setFotoActiva] = useState(0);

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

    const { ofertaMayor, totalOfertas } = resumenOfertas(lote);
    const ofertasLista = [...(lote.ofertas ?? [])].sort(
        (a, b) => b.cantidad - a.cantidad
    );
    const fotos = lote.mediaList ?? [];
    const imagenSeleccionada = fotos[fotoActiva] ?? fotos[0];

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
                        <Text style={styles.valorOro}>
                            {formatearMoneda(ofertaMayor ?? lote.precioSalida)}
                        </Text>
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