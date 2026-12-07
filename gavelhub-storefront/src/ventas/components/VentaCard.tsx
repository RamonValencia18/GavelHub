import React from 'react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../../common/utils/formatters';
import { getEstadoPagoLabel, getEstadoPagoMensaje } from '../../common/utils/ventaUtils';
import { formatearFecha, tituloLote } from '../../common/utils/loteUtils';
import type { VentaConDetalle } from '../types/venta';
import '../css/VentaCard.css';

interface VentaCardProps {
  venta: VentaConDetalle;
}

// Respaldo cuando el lote no está en el catálogo
export const VentaCard: React.FC<VentaCardProps> = ({ venta }) => {
  const { lote, estadoPago, monto, loteId, fechaLimitePago } = venta;
  const imagen = lote?.mediaList?.[0]?.url;
  const titulo = lote ? tituloLote(lote.descripcion) : 'Lote adjudicado';

  return (
    <article className="venta-card">
      <div className="venta-card__media">
        {imagen ? (
          <img src={imagen} alt="" className="venta-card__image" />
        ) : (
          <div className="venta-card__placeholder">Sin fotografía</div>
        )}
        <span className={`venta-card__badge venta-card__badge--${estadoPago.toLowerCase()}`}>
          {getEstadoPagoLabel(estadoPago)}
        </span>
      </div>

      <div className="venta-card__body">
        <h3 className="venta-card__title">{titulo}</h3>
        <div className="venta-card__amount">
          <span className="venta-card__amount-label">Monto adjudicado</span>
          <span className="venta-card__amount-value">
            {monto !== undefined ? formatCurrency(monto) : 'Por confirmar'}
          </span>
        </div>
        {estadoPago === 'PENDIENTE' && fechaLimitePago && (
          <p className="venta-card__note">Paga antes del {formatearFecha(fechaLimitePago)}.</p>
        )}
        <p className="venta-card__note">{getEstadoPagoMensaje(estadoPago)}</p>
      </div>

      <div className="venta-card__footer">
        <Link className="venta-card__action" to={`/lotes/${loteId}`}>
          Ver lote
        </Link>
      </div>
    </article>
  );
};
