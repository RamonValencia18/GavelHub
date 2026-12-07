import React, { useState, useEffect, useCallback } from 'react';
import { isAxiosError } from 'axios';
import { AlertTriangle, Search } from 'lucide-react';
import { useParams, Link } from 'react-router-dom';
import { obtenerLote } from '../services/lotesService';
import { ofertasService } from '../../ofertas/services/ofertasService';
import { GaleriaEspecimen } from '../components/GaleriaEspecimen';
import { HistorialOfertas } from '../../ofertas/components/HistorialOfertas';
import { ConsolaOferta } from '../../ofertas/components/ConsolaOferta';
import type { Lote } from '../types/lote';
import type { Oferta } from '../../ofertas/types/oferta';
import { useAuth } from '../../features/auth/context/AuthContext';
import { formatCurrency } from '../../common/utils/formatters';
import { formatearFecha, tituloLote } from '../../common/utils/loteUtils';
import '../css/DetalleLotePage.css';

export const DetalleLotePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { usuario, estaAutenticado } = useAuth();

  const [lote, setLote] = useState<Lote | null>(null);
  const [ofertas, setOfertas] = useState<Oferta[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Oferta propia que se resalta tras ofertar
  const [ofertaResaltadaId, setOfertaResaltadaId] = useState<string | null>(null);

  // Función para obtener el lote y sus ofertas desde el backend NestJS (Observer)
  // silencioso recarga sin mostrar la pantalla de carga
  const cargarDetalleYOfertas = useCallback(async (silencioso = false) => {
    if (!id) return;

    try {
      if (!silencioso) setCargando(true);
      setError(null);

      // 1. Petición HTTP real para obtener los datos del lote
      const datosLote = await obtenerLote(id);
      setLote(datosLote);

      // Sin sesión se usan las ofertas públicas del lote
      const publicas = (datosLote.ofertas ?? [])
        .filter((o) => o.estado === 'ACEPTADA' || o.estado === 'SUPERADA')
        .sort((a, b) => b.cantidad - a.cantidad);
      if (!estaAutenticado) {
        setOfertas(publicas);
        return publicas;
      }
      try {
        const historial = await ofertasService.obtenerHistorialPorLote(id);
        setOfertas(historial);
        return historial;
      } catch {
        setOfertas(publicas);
        return publicas;
      }
    } catch (err: unknown) {
      console.error('Error al consultar el lote:', err);
      setError(
        isAxiosError(err) && err.response?.status === 404
          ? 'Este lote no está disponible o fue retirado.'
          : 'No pudimos cargar la información del lote. Inténtalo nuevamente.'
      );
    } finally {
      setCargando(false);
    }
  }, [id, estaAutenticado]);

  useEffect(() => {
    if (id) {
      cargarDetalleYOfertas();
    }
  }, [id, cargarDetalleYOfertas]);

  // Manejador del evento de oferta exitosa
  const handleOfertaExitosa = async () => {
    const historial = await cargarDetalleYOfertas(true);
    const mia = historial?.find((oferta) => oferta.usuarioId === usuario?.id);
    if (mia) {
      setOfertaResaltadaId(mia.id);
      window.setTimeout(() => setOfertaResaltadaId(null), 3000);
    }
  };

  const ofertasValidas = ofertas.filter((o) => o.estado === 'ACEPTADA' || o.estado === 'SUPERADA');
  const ofertaMasAlta = ofertasValidas.length > 0
    ? Math.max(...ofertasValidas.map((o) => o.cantidad || 0))
    : undefined;
  const titulo = lote ? tituloLote(lote.descripcion) : '';
  const descripcionExtra = lote && lote.descripcion.trim() !== titulo ? lote.descripcion.trim() : null;

  return (
    <div className="lote-detalle-page">
      {/* Miga de pan / Breadcrumbs */}
      <nav className="breadcrumbs">
        <Link to="/lotes" className="breadcrumbs__link">Explorar lotes</Link>
        <span className="breadcrumbs__separator" aria-hidden="true">›</span>
        <span className="breadcrumbs__current" aria-current="page">{titulo || 'Lote'}</span>
      </nav>

      {/* CASO 1: CARGANDO */}
      {cargando && (
        <div className="lote-state lote-state--loading">
          <div className="spinner"></div>
          <p>Cargando lote...</p>
        </div>
      )}

      {/* CASO 2: ERROR */}
      {!cargando && error && (
        <div className="lote-state lote-state--error">
          <span className="lote-state__icon"><AlertTriangle size={22} /></span>
          <h3>No pudimos abrir este lote</h3>
          <p>{error}</p>
        </div>
      )}

      {/* CASO 3: LOTE VACÍO / NO ENCONTRADO */}
      {!cargando && !error && !lote && (
        <div className="lote-state lote-state--empty">
          <span className="lote-state__icon"><Search size={22} /></span>
          <h3>Lote no encontrado</h3>
          <p>El lote especificado no existe o ha sido retirado de la subasta.</p>
          <Link to="/lotes" className="lote-state__action">Volver al catálogo</Link>
        </div>
      )}

      {/* CASO 4: ÉXITO */}
      {!cargando && !error && lote && (
        <div className="lote-detalle-grid">
          {/* Columna Izquierda (~65%): Galería, Descripción e Historial Auditable */}
          <div className="lote-detalle-left">
            <GaleriaEspecimen
              descripcion={lote.descripcion}
              mediaList={lote.mediaList || []}
            />

            <section className="lote-info-panel">
              {lote.categoria && <span className="lote-info-panel__category">{lote.categoria}</span>}
              <h1 className="lote-info-panel__title">{titulo}</h1>
              {descripcionExtra && <p className="lote-info-panel__descripcion">{descripcionExtra}</p>}

              <dl className="lote-ficha">
                <div>
                  <dt>Estado de conservación</dt>
                  <dd>{lote.estadoConservacion || 'Sin especificar'}</dd>
                </div>
                <div>
                  <dt>Precio de salida</dt>
                  <dd className="num">{formatCurrency(lote.precioSalida)}</dd>
                </div>
                <div>
                  <dt>Incremento mínimo</dt>
                  <dd className="num">{formatCurrency(lote.incrementoMinimo)}</dd>
                </div>
                <div>
                  <dt>Precio de reserva</dt>
                  <dd>{lote.precioReserva > 0 ? 'Con reserva' : 'Sin reserva'}</dd>
                </div>
                <div>
                  <dt>Apertura</dt>
                  <dd>{formatearFecha(lote.fechaHoraApertura)}</dd>
                </div>
                <div>
                  <dt>Cierre</dt>
                  <dd>{formatearFecha(lote.fechaHoraCierre)}</dd>
                </div>
              </dl>
              {lote.precioReserva > 0 && (
                <p className="lote-ficha__nota">
                  Si la oferta más alta no alcanza el precio de reserva al cierre, el lote no se vende.
                </p>
              )}
            </section>

            <HistorialOfertas
              ofertas={ofertas}
              precioSalida={lote.precioSalida}
              usuarioActualId={usuario?.id}
              ofertaResaltadaId={ofertaResaltadaId}
              onRecargar={async () => { await cargarDetalleYOfertas(true); }}
            />
          </div>

          {/* Columna Derecha (~35%): Consola Sticky de Puja */}
          <div className="lote-detalle-right">
            <ConsolaOferta
              lote={lote}
              ofertaActual={ofertaMasAlta}
              totalOfertas={ofertasValidas.length}
              onOfertaRegistradaExitosamente={() => void handleOfertaExitosa()}
            />
          </div>
        </div>
      )}
    </div>
  );
};