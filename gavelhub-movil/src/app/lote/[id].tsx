import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Gavel, ImageOff, Lock, Minus, Plus, TriangleExclamationPoint, Trophy, X } from 'lucide-react-native';
import { useLote } from '@/hooks/useLote';
import { useAhora } from '@/hooks/useAhora';
import { useAvisoPrimerLugar } from '@/hooks/useAvisoPrimerLugar';
import { EstadoPantalla } from '@/componentes/EstadoPantalla';
import { CuentaRegresiva } from '@/componentes/CuentaRegresiva';
import { realizarOferta } from '@/api/oferta.service';
import { mensajeDeError } from '@/api/cliente';
import { vibracion } from '@/capacidades/vibracion';
import { avisar } from '@/componentes/dialogos';
import { formatearFecha, formatearMoneda, ofertasValidas, resumenOfertas, tituloLote } from '@/dominio/reglasLote';
import { colores } from '@/theme/colores';
import { estilosDetalle as styles } from '@/estilos/DetalleLote.styles';

export default function DetalleLoteScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { lote, cargando, error, recargar } = useLote(id);
    const ahora = useAhora();
    const superado = useAvisoPrimerLugar(lote);
    const { bottom } = useSafeAreaInsets();
    const [fotoActiva, setFotoActiva] = useState(0);
    const [montoPuja, setMontoPuja] = useState('');
    const [enviando, setEnviando] = useState(false);

    if (cargando && !lote) {
        return <EstadoPantalla tipo="cargando" titulo="Cargando lote" />;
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

    const { ofertaMayor, totalOfertas, postores } = resumenOfertas(lote);
    const incremento = lote.incrementoMinimo ?? 500;
    const baseActual = ofertaMayor ?? lote.precioSalida;
    const minimo = baseActual + incremento;
    const monto = Number(montoPuja || minimo);

    const ofertasLista = [...ofertasValidas(lote)].sort((a, b) => b.cantidad - a.cantidad);
    const fotos = lote.mediaList ?? [];
    const imagenSeleccionada = fotos[fotoActiva] ?? fotos[0];

    const cambiarMonto = (delta: number) => {
        const nuevo = Math.max(minimo, (Number.isFinite(monto) ? monto : minimo) + delta);
        setMontoPuja(String(nuevo));
        void vibracion.seleccion();
    };

    const handleOfertar = async () => {
        if (new Date(lote.fechaHoraCierre).getTime() <= Date.now()) {
            avisar('Subasta cerrando', 'El tiempo para ofertar en este lote ha terminado.');
            return;
        }

        if (!Number.isFinite(monto) || monto <= 0) {
            void vibracion.error();
            avisar('Monto inválido', 'Ingresa una cantidad numérica válida.');
            return;
        }

        if (monto < minimo) {
            void vibracion.error();
            avisar('Oferta muy baja', `La oferta mínima es de ${formatearMoneda(minimo)}.`);
            return;
        }

        try {
            setEnviando(true);
            await realizarOferta(lote.id, monto);
            setMontoPuja('');
            await recargar();
            void vibracion.exito();
            avisar('Oferta registrada', `Tu oferta de ${formatearMoneda(monto)} quedó registrada.`);
        } catch (err) {
            void vibracion.error();
            avisar('No se pudo ofertar', mensajeDeError(err));
        } finally {
            setEnviando(false);
        }
    };

    return (
        <ScrollView
            style={styles.contenedor}
            contentContainerStyle={{ paddingBottom: bottom + 32 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
        >
            <View style={styles.galeria}>
                {imagenSeleccionada ? (
                    <Image source={{ uri: imagenSeleccionada.url }} style={styles.fotoPrincipal} />
                ) : (
                    <View style={styles.sinFoto}>
                        <ImageOff size={32} color={colores.textoSuave} />
                        <Text style={styles.sinFotoTexto}>Sin fotografía</Text>
                    </View>
                )}
            </View>

            {fotos.length > 1 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.miniaturas}>
                    {fotos.map((item, idx) => (
                        <Pressable
                            key={item.id}
                            onPress={() => { setFotoActiva(idx); void vibracion.seleccion(); }}
                            style={[styles.miniatura, idx === fotoActiva && styles.miniaturaActiva]}
                            accessibilityRole="button"
                            accessibilityLabel={item.descripcion || `Foto ${idx + 1}`}
                        >
                            <Image source={{ uri: item.url }} style={styles.miniaturaImg} />
                        </Pressable>
                    ))}
                </ScrollView>
            )}

            <View style={styles.cuerpo}>
                <Text style={styles.titulo}>{tituloLote(lote.descripcion)}</Text>
                {lote.estadoConservacion ? (
                    <Text style={styles.subtitulo}>Estado de conservación · {lote.estadoConservacion}</Text>
                ) : null}

                <View style={styles.precioCaja}>
                    <Text style={styles.precioEtiqueta}>{ofertaMayor !== undefined ? 'Oferta actual' : 'Precio de salida'}</Text>
                    <Text style={styles.precioValor}>{formatearMoneda(baseActual)}</Text>
                    <View style={styles.metricas}>
                        <View style={styles.metrica}>
                            <Text style={styles.metricaValor}>{totalOfertas}</Text>
                            <Text style={styles.metricaEtiqueta}>{totalOfertas === 1 ? 'oferta' : 'ofertas'}</Text>
                        </View>
                        <View style={styles.metricaSeparador} />
                        <View style={styles.metrica}>
                            <Text style={styles.metricaValor}>{postores}</Text>
                            <Text style={styles.metricaEtiqueta}>{postores === 1 ? 'postor' : 'postores'}</Text>
                        </View>
                        <View style={styles.metricaSeparador} />
                        <View style={styles.metrica}>
                            <Text style={styles.metricaValor}>{formatearMoneda(incremento)}</Text>
                            <Text style={styles.metricaEtiqueta}>incremento</Text>
                        </View>
                    </View>
                </View>

                {lote.estado === 'ABIERTO' && (
                    <View style={styles.cuenta}>
                        <CuentaRegresiva cierre={lote.fechaHoraCierre} variante="pastilla" />
                    </View>
                )}

                {superado.montoSuperado !== null && puedeOfertar && (
                    <View style={styles.avisoSuperado} accessibilityRole="alert">
                        <TriangleExclamationPoint size={20} color={colores.rojo} />
                        <View style={styles.avisoSuperadoTexto}>
                            <Text style={styles.avisoSuperadoTitulo}>Perdiste el primer lugar</Text>
                            <Text style={styles.avisoSuperadoMensaje}>
                                Otro postor ofertó {formatearMoneda(superado.montoSuperado)}. Puedes volver a ofertar abajo.
                            </Text>
                        </View>
                        <Pressable onPress={superado.cerrar} hitSlop={10} accessibilityRole="button" accessibilityLabel="Cerrar aviso">
                            <X size={18} color={colores.textoSuave} />
                        </Pressable>
                    </View>
                )}

                {puedeOfertar ? (
                    <View style={styles.consola}>
                        <Text style={styles.consolaTitulo}>Tu oferta</Text>
                        <Text style={styles.consolaAyuda}>Mínimo {formatearMoneda(minimo)}</Text>

                        <View style={styles.stepper}>
                            <Pressable
                                style={({ pressed }) => [styles.stepperBoton, pressed && styles.presionado, monto <= minimo && styles.deshabilitado]}
                                onPress={() => cambiarMonto(-incremento)}
                                disabled={enviando || monto <= minimo}
                                accessibilityRole="button"
                                accessibilityLabel={`Bajar ${formatearMoneda(incremento)}`}
                            >
                                <Minus size={22} color={colores.navy} strokeWidth={2.4} />
                            </Pressable>
                            <TextInput
                                style={styles.stepperInput}
                                keyboardType="numeric"
                                value={montoPuja}
                                placeholder={String(minimo)}
                                placeholderTextColor={colores.navy}
                                onChangeText={(t) => setMontoPuja(t.replace(/[^0-9]/g, ''))}
                                editable={!enviando}
                                accessibilityLabel="Monto de la oferta"
                            />
                            <Pressable
                                style={({ pressed }) => [styles.stepperBoton, pressed && styles.presionado]}
                                onPress={() => cambiarMonto(incremento)}
                                disabled={enviando}
                                accessibilityRole="button"
                                accessibilityLabel={`Subir ${formatearMoneda(incremento)}`}
                            >
                                <Plus size={22} color={colores.navy} strokeWidth={2.4} />
                            </Pressable>
                        </View>

                        <Pressable
                            style={({ pressed }) => [styles.botonOfertar, pressed && styles.presionado, enviando && styles.deshabilitado]}
                            onPress={() => void handleOfertar()}
                            disabled={enviando}
                            accessibilityRole="button"
                            accessibilityState={{ busy: enviando }}
                        >
                            {enviando ? (
                                <ActivityIndicator color={colores.navy} />
                            ) : (
                                <>
                                    <Gavel size={20} color={colores.navy} strokeWidth={2.4} />
                                    <Text style={styles.botonOfertarTexto}>
                                        Ofertar {formatearMoneda(Number.isFinite(monto) ? monto : minimo)}
                                    </Text>
                                </>
                            )}
                        </Pressable>
                    </View>
                ) : (
                    <View style={styles.avisoCerrado}>
                        <Lock size={18} color={colores.textoSuave} />
                        <Text style={styles.avisoCerradoTexto}>
                            {lote.estado === 'PUBLICADO'
                                ? `La subasta abre el ${formatearFecha(lote.fechaHoraApertura)}.`
                                : 'La recepción de ofertas para este lote ha terminado.'}
                        </Text>
                    </View>
                )}

                <View style={styles.seccion}>
                    <Text style={styles.seccionTitulo}>Historial de ofertas</Text>
                    {error && <Text style={styles.avisoConexion}>Sin conexión, mostrando los últimos datos</Text>}
                </View>

                {ofertasLista.length === 0 ? (
                    <View style={styles.vacio}>
                        <Text style={styles.vacioTexto}>Todavía no hay ofertas. La primera arranca desde el precio de salida.</Text>
                    </View>
                ) : (
                    ofertasLista.map((item, index) => {
                        const lider = index === 0;
                        return (
                            <View key={item.id} style={[styles.oferta, lider && styles.ofertaLider]}>
                                <View style={[styles.posicion, lider && styles.posicionLider]}>
                                    {lider
                                        ? <Trophy size={16} color={colores.navy} strokeWidth={2.4} />
                                        : <Text style={styles.posicionTexto}>{index + 1}</Text>}
                                </View>
                                <View style={styles.ofertaInfo}>
                                    <Text style={styles.ofertaPostor}>Postor {item.usuarioId.slice(0, 4).toUpperCase()}</Text>
                                    <Text style={styles.ofertaFecha}>{formatearFecha(item.fechaHora)}</Text>
                                </View>
                                <View style={styles.ofertaDerecha}>
                                    <Text style={[styles.ofertaMonto, lider && styles.ofertaMontoLider]}>{formatearMoneda(item.cantidad)}</Text>
                                    {lider && <Text style={styles.ofertaLiderTexto}>Ganando</Text>}
                                </View>
                            </View>
                        );
                    })
                )}
            </View>
        </ScrollView>
    );
}
