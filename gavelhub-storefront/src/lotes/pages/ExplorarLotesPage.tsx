import React, { useState, useEffect, useCallback } from 'react';
import { AlertTriangle, RefreshCw, Search } from 'lucide-react';
import { listarLotes } from '../services/lotesService';
import { LoteCard } from '../components/LoteCard';
import { LotesFilterBar } from '../components/LotesFilterBar';
import type { Lote } from '../types/lote';
import { resumenOfertas } from '../../common/utils/loteUtils';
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

const esActivo = (lote: Lote) => lote.estado === 'ABIERTO' || lote.estado === 'PUBLICADO';
const precioVigente = (lote: Lote) => resumenOfertas(lote).ofertaMayor ?? lote.precioSalida;

// Cierre si ya abrió, apertura si aún no
function fechaClave(lote: Lote): number {
  const fecha = lote.estado === 'PUBLICADO' ? lote.fechaHoraApertura : lote.fechaHoraCierre;
  return new Date(fecha).getTime();
}

export const LoteSkeletonGrid: React.FC<{ cantidad?: number }> = ({ cantidad = 6 }) => (
  <div className="lot-grid" aria-hidden="true">
    {Array.from({ length: cantidad }, (_, i) => (
      <div key={i} className="lot-skeleton">
        <div className="lot-skeleton__media" />
        <div className="lot-skeleton__body">
          <div className="lot-skeleton__line lot-skeleton__line--titulo" />
          <div className="lot-skeleton__line lot-skeleton__line--corta" />
          <div className="lot-skeleton__line lot-skeleton__line--precio" />
        </div>
      </div>
    ))}
  </div>
);

export const ExplorarLotesPage: React.FC = () => {
  const [busqueda, setBusqueda] = useState<string>('');
  const [filtroEstado, setFiltroEstado] = useState<string>('TODOS');
  const [orden, setOrden] = useState<string>('proximo');
  const [favoritos, setFavoritos] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(leerIdsSeguidos().map((id) => [id, true])),
  );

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
      setError('No pudimos consultar el catálogo en este momento.');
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

  const texto = busqueda.trim().toLowerCase();
  const lotesFiltrados = lotes
    .filter((lote) => {
      const coincideBusqueda = lote.descripcion.toLowerCase().includes(texto);
      const coincideEstado =
        filtroEstado === 'TODOS' ||
        lote.estado === filtroEstado ||
        (filtroEstado === 'CERRADO' && lote.estado === 'RETIRADO');
      return coincideBusqueda && coincideEstado;
    })
    .sort((a, b) => {
      if (orden === 'precio-menor') return precioVigente(a) - precioVigente(b);
      if (orden === 'precio-mayor') return precioVigente(b) - precioVigente(a);
      // Activos primero, luego finalizados del más reciente
      if (esActivo(a) !== esActivo(b)) return esActivo(a) ? -1 : 1;
      if (esActivo(a)) {
        if (a.estado !== b.estado) return a.estado === 'ABIERTO' ? -1 : 1;
        return fechaClave(a) - fechaClave(b);
      }
      return fechaClave(b) - fechaClave(a);
    });

  const activos = lotesFiltrados.filter(esActivo);
  const finalizados = lotesFiltrados.filter((lote) => !esActivo(lote));
  const separarEnSecciones = filtroEstado === 'TODOS' && orden === 'proximo';
  const enCurso = lotes.filter((lote) => lote.estado === 'ABIERTO').length;

  const renderGrid = (lista: Lote[]) => (
    <div className="lot-grid">
      {lista.map((lote) => (
        <LoteCard
          key={lote.id}
          lote={lote}
          esFavorito={!!favoritos[lote.id]}
          onToggleFavorito={handleToggleFavorito}
        />
      ))}
    </div>
  );

  return (
    <div className="explorar-lotes-container">
      <header className="catalog-header">
        <div>
          <span className="catalog-header__eyebrow">Catálogo</span>
          <h1 className="catalog-header__title">Explorar lotes</h1>
          <p className="catalog-header__subtitle">
            Cada oferta queda registrada con su hora y el cierre lo marca el servidor.
          </p>
        </div>
        {!cargando && !error && lotes.length > 0 && (
          <dl className="catalog-header__resumen">
            <div>
              <dt>En subasta</dt>
              <dd>{enCurso}</dd>
            </div>
            <div>
              <dt>En catálogo</dt>
              <dd>{lotes.length}</dd>
            </div>
          </dl>
        )}
      </header>

      <LotesFilterBar
        busqueda={busqueda}
        onBusquedaChange={setBusqueda}
        filtroEstado={filtroEstado}
        onFiltroEstadoChange={setFiltroEstado}
        orden={orden}
        onOrdenChange={setOrden}
      />

      {cargando && (
        <>
          <p className="visually-hidden" role="status">Cargando catálogo</p>
          <LoteSkeletonGrid />
        </>
      )}

      {!cargando && error && (
        <div className="catalog-state catalog-state--error">
          <div className="catalog-state__icon"><AlertTriangle size={26} /></div>
          <div className="catalog-state__copy">
            <h3>El catálogo no pudo cargarse</h3>
            <p>{error} Revisa tu conexión e inténtalo de nuevo.</p>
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

      {!cargando && !error && lotesFiltrados.length === 0 && (
        <div className="catalog-state catalog-state--empty">
          <span className="catalog-state__icon"><Search size={22} /></span>
          <h3>{lotes.length === 0 ? 'Aún no hay lotes en el catálogo' : 'Ningún lote coincide'}</h3>
          <p>
            {lotes.length === 0
              ? 'Cuando la casa de subastas publique lotes aparecerán aquí.'
              : 'Prueba con otra palabra o quita los filtros.'}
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
              Quitar filtros
            </button>
          )}
        </div>
      )}

      {!cargando && !error && lotesFiltrados.length > 0 && (
        separarEnSecciones ? (
          <>
            {activos.length > 0 && (
              <section className="catalog-section" aria-labelledby="titulo-en-subasta">
                <h2 id="titulo-en-subasta" className="catalog-section__title">
                  En subasta <span className="catalog-section__count">{activos.length}</span>
                </h2>
                {renderGrid(activos)}
              </section>
            )}
            {finalizados.length > 0 && (
              <section className="catalog-section" aria-labelledby="titulo-resultados">
                <h2 id="titulo-resultados" className="catalog-section__title">
                  Resultados recientes <span className="catalog-section__count">{finalizados.length}</span>
                </h2>
                <p className="catalog-section__nota">Subastas que ya cerraron y su resultado.</p>
                {renderGrid(finalizados)}
              </section>
            )}
          </>
        ) : (
          <section className="catalog-section" aria-live="polite">
            <h2 className="catalog-section__title">
              Resultados <span className="catalog-section__count">{lotesFiltrados.length}</span>
            </h2>
            {renderGrid(lotesFiltrados)}
          </section>
        )
      )}
    </div>
  );
};
