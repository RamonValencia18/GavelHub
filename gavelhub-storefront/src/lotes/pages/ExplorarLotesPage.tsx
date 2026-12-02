import React, { useState, useEffect, useCallback } from 'react';
import { AlertTriangle, RefreshCw, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { listarLotes } from '../services/lotesService';
import { LoteCard } from '../components/LoteCard';
import { LotesFilterBar } from '../components/LotesFilterBar';
import type { Lote } from '../types/lote';
import '../css/ExplorarLotesPage.css';

const CLAVE_SEGUIDOS = 'gavelhub_seguidos';

function leerIdsSeguidos(): string[] {
  try {
    const guardados: unknown = JSON.parse(localStorage.getItem(CLAVE_SEGUIDOS) || '[]');
    if (!Array.isArray(guardados)) return [];
    return guardados.flatMap((item) => {
      if (typeof item === 'string') return [item];
      if (typeof item === 'object' && item !== null && 'id' in item && typeof item.id === 'string') {
        return [item.id];
      }
      return [];
    });
  } catch {
    return [];
  }
}

export const ExplorarLotesPage: React.FC = () => {
  const navigate = useNavigate();

  const [busqueda, setBusqueda] = useState<string>('');
  const [filtroEstado, setFiltroEstado] = useState<string>('TODOS');
  const [orden, setOrden] = useState<string>('proximo');
  const [favoritos, setFavoritos] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(leerIdsSeguidos().map((id) => [id, true])),
  );

  // Los 4 estados de UI exigidos
  const [lotes, setLotes] = useState<Lote[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const cargarLotes = useCallback(async () => {
    try {
      setCargando(true);
      setError(null);

      const datos = await listarLotes();
      setLotes(datos);

      // Conserva el formato antiguo (solo ids) y completa los datos guardados localmente.
      const idsSeguidos = leerIdsSeguidos();
      localStorage.setItem(
        CLAVE_SEGUIDOS,
        JSON.stringify(datos.filter((lote) => idsSeguidos.includes(lote.id))),
      );
    } catch {
      setError('GavelHub no pudo consultar el catálogo en este momento.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargarLotes();
  }, [cargarLotes]);

  const handleToggleFavorito = (id: string) => {
    setFavoritos((prev) => {
      const siguiente = { ...prev, [id]: !prev[id] };
      const ids = Object.entries(siguiente).filter(([, activo]) => activo).map(([loteId]) => loteId);
      localStorage.setItem(
        CLAVE_SEGUIDOS,
        JSON.stringify(lotes.filter((lote) => ids.includes(lote.id))),
      );
      return siguiente;
    });
  };

  const handleVerDetalle = (id: string) => {
    navigate(`/lotes/${id}`); // Redirección nativa de React Router
  };

  const lotesFiltrados = lotes
    .filter((lote) => {
      const coincideBusqueda = lote.descripcion
        .toLowerCase()
        .includes(busqueda.toLowerCase());
      const coincideEstado = filtroEstado === 'TODOS' || lote.estado === filtroEstado;
      return coincideBusqueda && coincideEstado;
    })
    .sort((a, b) => {
      if (orden === 'precio-menor') return a.precioSalida - b.precioSalida;
      if (orden === 'precio-mayor') return b.precioSalida - a.precioSalida;
      return new Date(a.fechaHoraCierre).getTime() - new Date(b.fechaHoraCierre).getTime();
    });

  return (
    <div className="explorar-lotes-container">
      <header className="catalog-header">
        <span className="catalog-header__eyebrow">GavelHub · Casa de subastas</span>
        <h1 className="catalog-header__title">Explorar lotes</h1>
        <p className="catalog-header__subtitle">
          Lotes curados con registro formal de ofertas en tiempo real.
        </p>
      </header>

      <LotesFilterBar
        busqueda={busqueda}
        onBusquedaChange={setBusqueda}
        filtroEstado={filtroEstado}
        onFiltroEstadoChange={setFiltroEstado}
        orden={orden}
        onOrdenChange={setOrden}
      />

      {/* CASO 1: CARGANDO */}
      {cargando && (
        <div className="catalog-state catalog-state--loading">
          <div className="spinner"></div>
          <p>Cargando catálogo de subastas...</p>
        </div>
      )}

      {/* CASO 2: ERROR */}
      {!cargando && error && (
        <div className="catalog-state catalog-state--error">
          <div className="catalog-state__icon"><AlertTriangle size={26} /></div>
          <div className="catalog-state__copy">
            <span className="catalog-state__eyebrow">Servicio temporalmente no disponible</span>
            <h3>El catálogo no pudo cargarse</h3>
            <p>{error}</p>
            <button
              type="button"
              className="btn-retry"
              onClick={() => void cargarLotes()}
              disabled={cargando}
            >
              <RefreshCw size={16} />
              Reintentar
            </button>
          </div>
        </div>
      )}

      {/* CASO 3: LISTA VACÍA */}
      {!cargando && !error && lotesFiltrados.length === 0 && (
        <div className="catalog-state catalog-state--empty">
          <span className="catalog-state__icon"><Search size={22} /></span>
          <h3>{lotes.length === 0 ? 'No hay lotes disponibles' : 'No se encontraron lotes'}</h3>
          <p>
            {lotes.length === 0
              ? 'Por ahora no hay subastas publicadas. Puedes volver a consultar en un momento.'
              : 'No hay subastas que coincidan con tu búsqueda o los filtros seleccionados. Prueba con otros criterios.'}
          </p>
          {lotes.length === 0 ? (
            <button type="button" className="btn-retry" onClick={() => void cargarLotes()}>
              Volver a consultar
            </button>
          ) : (
            <button
              type="button"
              className="btn-retry"
              onClick={() => {
                setBusqueda('');
                setFiltroEstado('TODOS');
              }}
            >
              Ver todos los lotes
            </button>
          )}
        </div>
      )}

      {/* CASO 4: ÉXITO (LISTA CON DATOS) */}
      {!cargando && !error && lotesFiltrados.length > 0 && (
        <>
          <div className="catalog-results-bar" aria-live="polite">
            <span>Selección disponible</span>
            <span className="catalog-results-bar__count">
              {lotesFiltrados.length} {lotesFiltrados.length === 1 ? 'lote' : 'lotes'}
            </span>
          </div>
          <div className="lot-grid">
          {lotesFiltrados.map((lote) => (
            <LoteCard
              key={lote.id}
              lote={lote}
              esFavorito={!!favoritos[lote.id]}
              onVerDetalle={handleVerDetalle}
              onToggleFavorito={handleToggleFavorito}
            />
          ))}
          </div>
        </>
      )}
    </div>
  );
};