import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Clock3, Star } from 'lucide-react';
import type { Lote } from '../types/lote';
import type { VentaConDetalle } from '../../ventas/types/venta';
import { getEstadoPagoLabel, getEstadoPagoMensaje } from '../../common/utils/ventaUtils';
import { formatCurrency } from '../../common/utils/formatters';
import {
  getEstadoLoteLabel,
  calcularTiempoRestante,
} from '../../common/utils/loteUtils';
import '../css/LoteCard.css';

interface LoteCardProps {
  lote: Lote;
  ofertaMasAlta?: number;
  totalOfertas?: number;
  esFavorito?: boolean;
  ventaAdjudicada?: VentaConDetalle;
  onVerDetalle: (id: string) => void;
  onToggleFavorito?: (id: string) => void;
}

function formatearPlazo(plazo?: string | Date | null): string {
  if (!plazo) return 'No informado por el servicio';
  const fecha = new Date(plazo);
  return Number.isNaN(fecha.getTime())
    ? String(plazo)
    : new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium' }).format(fecha);
}

export const LoteCard: React.FC<LoteCardProps> = ({
  lote,
  ofertaMasAlta,
  totalOfertas = 0,
  esFavorito = false,
  ventaAdjudicada,
  onVerDetalle,
  onToggleFavorito,
}) => {
  const { id, descripcion, estado, precioSalida, fechaHoraCierre, mediaList } = lote;

  const imagenPrincipal = mediaList && mediaList.length > 0 ? mediaList[0].url : '';
  const montoVigente = ventaAdjudicada
    ? ventaAdjudicada.monto
    : ofertaMasAlta ?? precioSalida;
  const [ahora, setAhora] = useState(Date.now());

  useEffect(() => {
    const intervalo = window.setInterval(() => setAhora(Date.now()), 1000);
    return () => window.clearInterval(intervalo);
  }, []);

  const tiempo = calcularTiempoRestante(fechaHoraCierre, ahora);
  const tiempoVisible = tiempo.finalizado
    ? 'Subasta finalizada'
    : tiempo.dias > 0
      ? `Quedan ${tiempo.dias}d ${tiempo.horas}h ${tiempo.minutos}m ${tiempo.segundos}s`
      : `Quedan ${tiempo.horas}h ${tiempo.minutos}m ${tiempo.segundos}s`;

  return (
    <article className="lot-card">
      <div className="lot-card__media">
        {imagenPrincipal ? (
          <img
            src={imagenPrincipal}
            alt={descripcion}
            className="lot-card__image"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="lot-card__image-placeholder">Sin imagen</div>
        )}

        <span className={`lot-card__badge lot-card__badge--${estado.toLowerCase()}`}>
          {getEstadoLoteLabel(estado)}
        </span>

        {!ventaAdjudicada && onToggleFavorito && (
          <button
            type="button"
            className={`lot-card__fav-btn ${esFavorito ? 'lot-card__fav-btn--active' : ''}`}
            onClick={() => onToggleFavorito(id)}
            aria-label={esFavorito ? 'Dejar de seguir lote' : 'Seguir lote'}
          >
            <Star size={16} fill={esFavorito ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>

      <div className="lot-card__body">
        {lote.categoria && <span className="lot-card__category">{lote.categoria}</span>}
        <h3 className="lot-card__title">{descripcion}</h3>

        <div className="lot-card__pricing">
          <div className="lot-card__price-block">
            <span className="lot-card__price-label">
              {ventaAdjudicada || estado === 'CERRADO' ? 'Monto final' : 'Oferta actual'}
            </span>
            <span className={`lot-card__price-amount ${montoVigente === undefined ? 'lot-card__price-amount--unknown' : ''}`}>
              {montoVigente === undefined
                ? 'No informado por el servicio'
                : formatCurrency(montoVigente)}
            </span>
          </div>
          {!ventaAdjudicada && <span className="lot-card__bids-count">{totalOfertas} ofertas</span>}
        </div>

        {ventaAdjudicada ? (
          <dl className="lot-card__sale-details">
            <div>
              <dt>Estado del pago</dt>
              <dd>{getEstadoPagoLabel(ventaAdjudicada.estadoPago)}</dd>
            </div>
            <div>
              <dt>Plazo de pago</dt>
              <dd>{formatearPlazo(ventaAdjudicada.plazoPago)}</dd>
            </div>
            <div>
              <dt>Estado de entrega</dt>
              <dd>{ventaAdjudicada.estadoEntrega || 'No informado por el servicio'}</dd>
            </div>
            <p>{getEstadoPagoMensaje(ventaAdjudicada.estadoPago)}</p>
          </dl>
        ) : (
          <div className="lot-card__timer">
            <span className="lot-card__timer-icon"><Clock3 size={14} /></span>
            <span>{tiempoVisible}</span>
          </div>
        )}
      </div>

      <div className="lot-card__footer">
        <button
          type="button"
          className="lot-card__action-btn"
          onClick={() => onVerDetalle(id)}
        >
          Ver lote
          <ArrowUpRight size={16} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
};