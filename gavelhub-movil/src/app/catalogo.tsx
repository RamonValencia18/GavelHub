import { useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Gavel, LogOut } from 'lucide-react-native';
import { useLotes } from '@/hooks/useLotes';
import { useAvisosDeOfertas } from '@/hooks/useAvisosDeOfertas';
import { alTocarNotificacion } from '@/capacidades/notificaciones';
import { usePermisoAvisos } from '@/hooks/usePermisoAvisos';
import { AvisoPermiso } from '@/componentes/AvisoPermiso';
import { LoteFila } from '@/componentes/LoteFila';
import { EstadoPantalla } from '@/componentes/EstadoPantalla';
import { limpiarSesion } from '@/api/auth.service';
import { vibracion } from '@/capacidades/vibracion';
import { confirmar } from '@/componentes/dialogos';
import { colores } from '@/theme/colores';
import { estilosCatalogo as styles } from '@/estilos/Catalogo.styles';
import type { Lote } from '@/dominio/lote';

type Filtro = 'TODOS' | 'ABIERTO' | 'PUBLICADO';

const FILTROS: { valor: Filtro; texto: string }[] = [
    { valor: 'TODOS', texto: 'Todos' },
    { valor: 'ABIERTO', texto: 'En curso' },
    { valor: 'PUBLICADO', texto: 'Próximos' },
];

// En curso por cierre, luego próximos por apertura
function ordenar(a: Lote, b: Lote): number {
    if (a.estado !== b.estado) return a.estado === 'ABIERTO' ? -1 : 1;
    const fecha = (l: Lote) => new Date(l.estado === 'ABIERTO' ? l.fechaHoraCierre : l.fechaHoraApertura).getTime();
    return fecha(a) - fecha(b);
}

export default function LotesScreen() {
    const router = useRouter();
    const { top, bottom } = useSafeAreaInsets();
    const { lotes, loading, error, recargar } = useLotes(15000);
    const [filtro, setFiltro] = useState<Filtro>('TODOS');

    const permiso = usePermisoAvisos();
    useAvisosDeOfertas(lotes);
    useEffect(() => alTocarNotificacion((id) => router.push(`/lote/${id}`)), [router]);

    const activos = lotes.filter((l) => l.estado === 'ABIERTO' || l.estado === 'PUBLICADO');
    const visibles = activos.filter((l) => filtro === 'TODOS' || l.estado === filtro).sort(ordenar);
    const enCurso = activos.filter((l) => l.estado === 'ABIERTO').length;

    const cerrarSesion = async () => {
        void vibracion.toque();
        if (await confirmar('Cerrar sesión', '¿Quieres salir de tu cuenta?', 'Cerrar sesión')) {
            limpiarSesion();
            router.replace('/');
        }
    };

    const elegirFiltro = (valor: Filtro) => {
        if (valor === filtro) return;
        void vibracion.seleccion();
        setFiltro(valor);
    };

    const encabezado = (
        <>
            <View style={[styles.encabezado, { paddingTop: top + 12 }]}>
                <View style={styles.barra}>
                    <View style={styles.marca}>
                        <View style={styles.logo}>
                            <Gavel size={18} color={colores.navy} strokeWidth={2.4} />
                        </View>
                        <Text style={styles.marcaTexto}>GavelHub</Text>
                    </View>
                    <Pressable
                        onPress={() => void cerrarSesion()}
                        style={({ pressed }) => [styles.botonSalir, pressed && { opacity: 0.7 }]}
                        accessibilityRole="button"
                        accessibilityLabel="Cerrar sesión"
                        hitSlop={8}
                    >
                        <LogOut size={18} color={colores.blanco} />
                    </Pressable>
                </View>

                <Text style={styles.saludo}>Catálogo</Text>
                <Text style={styles.titulo}>Subastas en vivo</Text>

                <View style={styles.resumen}>
                    <View style={styles.cifra}>
                        <View style={styles.cifraFila}>
                            <View style={styles.puntoVivo} />
                            <Text style={styles.cifraValor}>{enCurso}</Text>
                        </View>
                        <Text style={styles.cifraEtiqueta}>en curso</Text>
                    </View>
                    <View style={styles.cifra}>
                        <Text style={styles.cifraValor}>{activos.length - enCurso}</Text>
                        <Text style={styles.cifraEtiqueta}>abren pronto</Text>
                    </View>
                </View>
            </View>

            <View style={styles.filtros}>
                {FILTROS.map((f) => {
                    const activo = filtro === f.valor;
                    return (
                        <Pressable
                            key={f.valor}
                            onPress={() => elegirFiltro(f.valor)}
                            style={[styles.chip, activo && styles.chipActivo]}
                            accessibilityRole="button"
                            accessibilityState={{ selected: activo }}
                        >
                            <Text style={[styles.chipTexto, activo && styles.chipTextoActivo]}>{f.texto}</Text>
                        </Pressable>
                    );
                })}
            </View>

            <AvisoPermiso estado={permiso.estado} onAbrirAjustes={permiso.abrirAjustes} />
        </>
    );

    if (loading && lotes.length === 0) {
        return (
            <View style={styles.contenedor}>
                <Stack.Screen options={{ headerShown: false }} />
                <EstadoPantalla tipo="cargando" titulo="Cargando catálogo" />
            </View>
        );
    }

    if (error && lotes.length === 0) {
        return (
            <View style={styles.contenedor}>
                <Stack.Screen options={{ headerShown: false }} />
                <EstadoPantalla
                    tipo="error"
                    titulo="No se pudo cargar el catálogo"
                    mensaje={error}
                    textoBoton="Reintentar"
                    onPressBoton={() => void recargar()}
                />
            </View>
        );
    }

    return (
        <View style={styles.contenedor}>
            <Stack.Screen options={{ headerShown: false }} />
            <FlatList
                data={visibles}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => <LoteFila lote={item} />}
                ListHeaderComponent={encabezado}
                ListEmptyComponent={
                    <EstadoPantalla
                        tipo="vacio"
                        titulo={filtro === 'TODOS' ? 'Sin subastas por ahora' : 'Nada en este filtro'}
                        mensaje="Desliza hacia abajo para buscar de nuevo."
                    />
                }
                contentContainerStyle={[styles.lista, { paddingBottom: bottom + 24 }]}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={loading} onRefresh={() => void recargar()} tintColor={colores.dorado} colors={[colores.dorado]} />
                }
            />
        </View>
    );
}
