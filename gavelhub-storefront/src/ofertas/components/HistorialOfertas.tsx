import React, { useState } from 'react';
import { Gavel, RefreshCw } from 'lucide-react';
import type { Oferta } from '../types/oferta';
import './HistorialOfertas.css';

interface HistorialOfertasProps {
  ofertas?: Oferta[];
  precioSalida: number;
  usuarioActualId?: string;
  ofertaResaltadaId?: string | null;
  onRecargar?: () => Promise<void> | void;
}

export const HistorialOfertas: React.FC<HistorialOfertasProps> = ({
  ofertas = [],
  precioSalida,
  usuarioActualId,
  ofertaResaltadaId,
  onRecargar,
}) => {
  const [actualizando, setActualizando] = useState<boolean>(false);

  const formatearMoneda = (monto: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      maximumFractionDigits: 0,
    }).format(monto);
  };

  const formatearHora = (fechaHora: string | Date) => {
    return new Intl.DateTimeFormat('es-MX', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(new Date(fechaHora));
  };

  const ETIQUETAS: Record<string, string> = {
    SUPERADA: 'Superada',
    RECHAZADA: 'Rechazada',
    ANULADA: 'Anulada',
    ACEPTADA: 'Vigente',
  };

  const handleRecargarManual = async () => {
    if (!onRecargar || actualizando) return;
    try {
      setActualizando(true);
      await onRecargar();
    } catch (err) {
      console.error('Error al recargar el historial de ofertas:', err);
    } finally {
      setActualizando(false);
    }
  };

  return (
    <section className="bid-history">
      <div className="bid-history__header">
        <div>
          <div className="bid-history__title-block">
            <span className="bid-history__gavel-icon"><Gavel size={17} /></span>
            <h2 className="bid-history__title">Historial de ofertas</h2>
          </div>
          <p className="bid-history__subtitle">
            Todas las ofertas en el orden en que llegaron al servidor.
          </p>
        </div>

        {/* Botón Institucional de Recarga Manual */}
        {onRecargar && (
          <button
            type="button"
            onClick={handleRecargarManual}
            disabled={actualizando}
            className="bid-history__refresh-btn"
          >
            <span className={actualizando ? 'bid-history__refresh-icon bid-history__refresh-icon--active' : 'bid-history__refresh-icon'}>
              <RefreshCw size={14} />
            </span>
            <span>{actualizando ? 'Actualizando...' : 'Actualizar'}</span>
          </button>
        )}
      </div>

      <div className="bid-history__table-wrapper">
        <table className="bid-history__table">
          <thead>
            <tr>
              <th>Participante</th>
              <th className="text-right">Monto</th>
              <th className="hidden-mobile">Recibida</th>
              <th className="text-right">Estado</th>
            </tr>
          </thead>
          <tbody>
            {ofertas.length === 0 && (
              <tr className="bid-history__empty-row">
                <td colSpan={4}>
                  Todavía no hay ofertas. La primera arranca desde el precio de salida.
                </td>
              </tr>
            )}
            {ofertas.map((oferta, idx) => {
              const esLider = idx === 0 && oferta.estado === 'ACEPTADA';
              const esMio = oferta.usuarioId === usuarioActualId;

              return (
                <tr
                  key={oferta.id}
                  className={`bid-history__row ${
                    esLider ? 'bid-history__row--winning' : ''
                  } ${esMio ? 'bid-history__row--mia' : ''} ${
                    oferta.id === ofertaResaltadaId ? 'bid-history__row--nueva' : ''
                  }`}
                >
                  <td className="bid-history__user-cell">
                    {esLider && (
                      <span className="bid-history__indicator"></span>
                    )}
                    <span className="bid-history__user-name">
                      {`Postor ${oferta.usuarioId ? oferta.usuarioId.slice(0, 4).toUpperCase() : ''}`}
                      {esMio && <span className="bid-history__tu">Tú</span>}
                    </span>
                  </td>

                  <td className="bid-history__amount-cell">
                    {formatearMoneda(oferta.cantidad || 0)}
                  </td>

                  <td className="bid-history__time-cell hidden-mobile">
                    {formatearHora(oferta.fechaHora || new Date())}
                  </td>

                  <td className="bid-history__status-cell text-right">
                    {esLider ? (
                      <span className="badge-status badge-status--winning">
                        <span className="pulse-dot"></span>
                        Ganando
                      </span>
                    ) : (
                      <span className="badge-status badge-status--outbid">
                        {ETIQUETAS[oferta.estado] ?? 'Superada'}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}

            {/* Fila base de la subasta */}
            <tr className="bid-history__row bid-history__row--base">
              <td className="bid-history__user-cell">Precio de salida</td>
              <td className="bid-history__amount-cell">
                {formatearMoneda(precioSalida)}
              </td>
              <td className="bid-history__time-cell hidden-mobile"></td>
              <td className="bid-history__status-cell text-right">
                <span className="badge-status badge-status--base">Inicio</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
};