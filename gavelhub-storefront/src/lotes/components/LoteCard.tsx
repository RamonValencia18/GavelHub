import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock3, Star } from 'lucide-react';
import type { Lote } from '../types/lote';
import type { VentaConDetalle } from '../../ventas/types/venta';
import { getEstadoPagoLabel, getEstadoPagoMensaje } from '../../common/utils/ventaUtils';
import { formatCurrency } from '../../common/utils/formatters';
import {
  calcularTiempoRestante,
  type TiempoRestante,
  esUrgente,
  formatearFecha,
  resultadoLote,
  resumenOfertas,
  tituloLote,
} from '../../common/utils/loteUtils';
import '../css/LoteCard.css';

interface LoteCardProps {
  lote: Lote;
  esFavorito?: boolean;
  ventaAdjudicada?: VentaConDetalle;
  onToggleFavorito?: (id: string) => void;
}

const ETIQUETA_ESTADO = {
  'en-curso': 'En curso',
  proximo: 'Abre pronto',
  vendido: 'Vendido',
  'sin-vender': 'Sin vender',
  retirado: 'Retirado',
} as const;

function textoCierre(t: TiempoRestante, urgente: boolean): string {
  if (urgente) return `Cierra en ${t.minutos} min ${String(t.segundos).padStart(2, '0')} s`;
  if (t.dias > 0) return `Cierra en ${t.dias} d ${t.horas} h`;
  if (t.horas > 0) return `Cierra en ${t.horas} h ${t.minutos} min`;
  return `Cierra en ${t.minutos} min`;
}

export const LoteCard: React.FC<LoteCardProps> = ({
  lote,
  esFavorito = false,
  ventaAdjudicada,
  onToggleFavorito,
}) => {
  const { id, descripcion, precioSalida, fechaHoraCierre, fechaHoraApertura, mediaList } = lote;
  // En Mis ganados siempre se muestra como ganado
  const resultado = ventaAdjudicada ? 'vendido' : resultadoLote(lote);
  const { ofertaMayor, totalOfertas } = resumenOfertas(lote);
  const imagenPrincipal = mediaList?.[0]?.url ?? '';
  const titulo = tituloLote(descripcion);

  const [ahora, setAhora] = useState(Date.now());
  useEffect(() => {
    if (resultado !== 'en-curso') return;
    const intervalo = window.setInterval(() => setAhora(Date.now()), 1000);
    return () => window.clearInterval(intervalo);
  }, [resultado]);

  const tiempo = calcularTiempoRestante(fechaHoraCierre, ahora);
  const urgente = resultado === 'en-curso' && esUrgente(tiempo);

  let etiquetaPrecio = 'Precio de salida';
  let monto: number | undefined = precioSalida;
  if (ventaAdjudicada) {
    etiquetaPrecio = 'Monto adjudicado';
    monto = ventaAdjudicada.monto ?? ofertaMayor;
  } else if (resultado === 'en-curso' && ofertaMayor !== undefined) {
    etiquetaPrecio = 'Oferta actual';
    monto = ofertaMayor;
  } else if (resultado === 'vendido') {
    etiquetaPrecio = 'Vendido en';
    monto = ofertaMayor;
  }

  const apagado = resultado === 'sin-vender' || resultado === 'retirado';

  return (
    <article className={`lot-card lot-card--${resultado} ${urgente ? 'lot-card--urgente' : ''}`}>
      <div className="lot-card__media">
        {imagenPrincipal ? (
          <img
            src={imagenPrincipal}
            alt=""
            className="lot-card__image"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="lot-card__image-placeholder">Sin fotografía</div>
        )}

        <span className={`lot-card__badge lot-card__badge--${resultado}`}>
          {resultado === 'en-curso' && <span className="lot-card__dot" aria-hidden="true" />}
          {ventaAdjudicada ? 'Ganado' : ETIQUETA_ESTADO[resultado]}
        </span>

        {!ventaAdjudicada && onToggleFavorito && (
          <button
            type="button"
            className={`lot-card__fav-btn ${esFavorito ? 'lot-card__fav-btn--active' : ''}`}
            onClick={() => onToggleFavorito(id)}
            aria-label={esFavorito ? `Dejar de seguir ${titulo}` : `Seguir ${titulo}`}
            aria-pressed={esFavorito}
          >
            <Star size={16} fill={esFavorito ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>

      <div className="lot-card__body">
        {lote.categoria && <span className="lot-card__category">{lote.categoria}</span>}
        <h3 className="lot-card__title">
          <Link to={`/lotes/${id}`} className="lot-card__link">{titulo}</Link>
        </h3>

        <div className="lot-card__pricing">
          <div className="lot-card__price-block">
            <span className="lot-card__price-label">{etiquetaPrecio}</span>
            <span className={`lot-card__price-amount ${apagado ? 'lot-card__price-amount--muted' : ''}`}>
              {monto !== undefined ? formatCurrency(monto) : 'Por confirmar'}
            </span>
          </div>
          {!ventaAdjudicada && (resultado === 'en-curso' || resultado === 'vendido') && (
            <span className="lot-card__bids-count">
              {totalOfertas} {totalOfertas === 1 ? 'oferta' : 'ofertas'}
            </span>
          )}
        </div>

        {ventaAdjudicada ? (
          <dl className="lot-card__sale-details">
            <div>
              <dt>Pago</dt>
              <dd>
                <span className={`lot-card__pago lot-card__pago--${ventaAdjudicada.estadoPago.toLowerCase()}`}>
                  {getEstadoPagoLabel(ventaAdjudicada.estadoPago)}
                </span>
              </dd>
            </div>
            {ventaAdjudicada.estadoPago === 'PENDIENTE' && ventaAdjudicada.fechaLimitePago && (
              <div>
                <dt>Paga antes del</dt>
                <dd>{formatearFecha(ventaAdjudicada.fechaLimitePago)}</dd>
              </div>
            )}
            {ventaAdjudicada.estadoPago === 'PAGADO' && ventaAdjudicada.fechaPago && (
              <div>
                <dt>Pagado el</dt>
                <dd>{formatearFecha(ventaAdjudicada.fechaPago, false)}</dd>
              </div>
            )}
            {ventaAdjudicada.estadoPago === 'PAGADO' && (
              <div>
                <dt>Entrega</dt>
                <dd>
                  {ventaAdjudicada.entregado
                    ? ventaAdjudicada.fechaEntrega
                      ? `Entregado el ${formatearFecha(ventaAdjudicada.fechaEntrega, false)}`
                      : 'Entregado'
                    : 'Te avisaremos para coordinarla'}
                </dd>
              </div>
            )}
            <p>{getEstadoPagoMensaje(ventaAdjudicada.estadoPago)}</p>
          </dl>
        ) : (
          <p className={`lot-card__meta ${urgente ? 'lot-card__meta--urgente' : ''}`}>
            <Clock3 size={14} aria-hidden="true" />
            {resultado === 'en-curso' && (tiempo.finalizado ? 'Cerrando subasta' : textoCierre(tiempo, urgente))}
            {resultado === 'proximo' && `Abre el ${formatearFecha(fechaHoraApertura)}`}
            {(resultado === 'vendido' || resultado === 'sin-vender') && `Cerró el ${formatearFecha(fechaHoraCierre, false)}`}
            {resultado === 'retirado' && 'Retirado de la subasta'}
          </p>
        )}
      </div>
    </article>
  );
};
