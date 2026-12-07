import { FlatList, StyleSheet, View } from 'react-native';
import { useLotes } from '@/hooks/useLotes';
import { LoteFila } from '@/componentes/LoteFila';
import { EstadoPantalla } from '@/componentes/EstadoPantalla';
import { colores } from '@/theme/colores';

export default function LotesScreen() {
    const { lotes, loading, error } = useLotes();

    const lotesActivos = lotes.filter(
        (l) => l.estado === 'ABIERTO' || l.estado === 'PUBLICADO'
    );

    return (
        <View style={styles.contenedor}>
            {loading ? (
                <EstadoPantalla tipo="cargando" titulo="Cargando catálogo en vivo..." />
            ) : error ? (
                <EstadoPantalla
                    tipo="error"
                    titulo="Error de conexión"
                    mensaje={error}
                />
            ) : lotesActivos.length === 0 ? (
                <EstadoPantalla
                    tipo="vacio"
                    titulo="Sin lotes activos"
                    mensaje="No hay subastas abiertas o publicadas en este momento."
                />
            ) : (
                <FlatList
                    data={lotesActivos}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.lista}
                    renderItem={({ item }) => <LoteFila lote={item} />}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    contenedor: {
        flex: 1,
        backgroundColor: colores.crema,
    },
    lista: {
        padding: 14,
    },
});