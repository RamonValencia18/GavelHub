import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Gavel } from 'lucide-react';
import type { Lote } from '../../lotes/types/lote';
import { useRealizarOferta } from '../hooks/useRealizarOferta';
import { useAuth } from '../../features/auth/context/AuthContext';
import {
  calcularTiempoRestante,
  esUrgente,
  formatearFecha,
  formatearTiempoRestante,
} from '../../common/utils/loteUtils';
import './ConsolaOferta.css';

interface ConsolaOfertaProps {
  lote: Lote;
  ofertaActual?: number;
  totalOfertas?: number;
  onOfertaRegistradaExitosamente?: () => void;
}

export const ConsolaOferta: React.FC<ConsolaOfertaProps> = ({
  lote,
  ofertaActual,
  totalOfertas = 0,
  onOfertaRegistradaExitosamente,
}) => {
  const { id, estado, precioSalida, incrementoMinimo } = lote;
  const { estaAutenticado } = useAuth();
  const { enviando, errorMensaje, enviarOferta, limpiarError } = useRealizarOferta();

  // Calcular el monto actual y el mínimo requerido
  const montoVigente = ofertaActual ?? precioSalida;
  const minimoRequerido = montoVigente + incrementoMinimo;

  const [montoInput, setMontoInput] = useState<number>(minimoRequerido);
  const [errorLocal, setErrorLocal] = useState<string | null>(null);
  const [exitoMensaje, setExitoMensaje] = useState<string | null>(null);
  const [ahora, setAhora] = useState(Date.now());

  useEffect(() => {
    const intervalo = window.setInterval(() => setAhora(Date.now()), 1000);
    return () => window.clearInterval(intervalo);
  }, []);

  // Sincronizar el input si la oferta actual del lote cambia dinámicamente
  useEffect(() => {
    setMontoInput(minimoRequerido);
  }, [ofertaActual, precioSalida, incrementoMinimo]);

  const formatearMoneda = (monto: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      maximumFractionDigits: 0,
    }).format(monto);
  };

  const handleIncrementar = () => {
    limpiarError();
    setErrorLocal(null);
    setExitoMensaje(null);

    if (!estaAutenticado) {
      setErrorLocal('Debes iniciar sesión como participante para realizar una oferta.');
      return;
    }
    setMontoInput((prev) => prev + incrementoMinimo);
  };

  const handleDecrementar = () => {
    if (montoInput - incrementoMinimo >= minimoRequerido) {
      limpiarError();
      setErrorLocal(null);
      setExitoMensaje(null);
      setMontoInput((prev) => prev - incrementoMinimo);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    limpiarError();
    setErrorLocal(null);
    setExitoMensaje(null);

    // Validación preventiva en el cliente antes de golpear la red
    if (montoInput < minimoRequerido) {
      setErrorLocal(`La oferta debe ser de al menos ${formatearMoneda(minimoRequerido)}.`);
      return;
    }

    // Enviar oferta al backend NestJS
    const exito = await enviarOferta(id, montoInput, minimoRequerido);
    
    if (exito) {
      // 1. Mostrar banner de éxito visual
      setExitoMensaje(`Tu oferta de ${formatearMoneda(montoInput)} quedó registrada y ahora vas ganando.`);

      // 2. Notificar de forma segura al componente padre si la prop existe
      onOfertaRegistradaExitosamente?.();

      // 3. Incrementar el stepper para la siguiente postura
      setMontoInput(montoInput + incrementoMinimo);

      // Ocultar la alerta de éxito automáticamente tras 4 segundos
      setTimeout(() => {
        setExitoMensaje(null);
      }, 4000);
    }
  };

  const mensajeErrorMostrar = errorLocal || errorMensaje;
  const tiempo = calcularTiempoRestante(lote.fechaHoraCierre, ahora);
  const subastaAbierta = estado === 'ABIERTO';
  const subastaFinalizada = estado === 'CERRADO' || estado === 'RETIRADO' || tiempo.finalizado;
  const noAceptaOfertas = !subastaAbierta || subastaFinalizada;
  const urgente = subastaAbierta && esUrgente(tiempo);
  const vendido = estado === 'CERRADO' && ofertaActual !== undefined && ofertaActual >= lote.precioReserva;

  const etiquetaEstado = estado === 'PUBLICADO'
    ? 'Abre pronto'
    : estado === 'RETIRADO'
      ? 'Lote retirado'
      : estado === 'CERRADO'
        ? vendido ? 'Vendido' : 'Sin vender'
        : subastaFinalizada ? 'Cerrando subasta' : 'Subasta abierta';

  const etiquetaPrecio = estado === 'CERRADO'
    ? vendido ? 'Vendido en' : 'Precio de salida'
    : ofertaActual !== undefined ? 'Oferta actual' : 'Precio de salida';

  return (
    <div className="bidding-console">
      <div className="bidding-console__header">
        <div className={`bidding-console__status-tag ${noAceptaOfertas ? 'bidding-console__status-tag--closed' : 'bidding-console__status-tag--active'}`}>
          <span className="pulse-dot"></span>
          <span>{etiquetaEstado}</span>
        </div>
        {!noAceptaOfertas && (
          <span className="bidding-console__conteo">
            {totalOfertas} {totalOfertas === 1 ? 'oferta' : 'ofertas'}
          </span>
        )}
      </div>

      <div className="bidding-console__current-price">
        <span className="bidding-console__label">{etiquetaPrecio}</span>
        <div className="bidding-console__amount">
          {formatearMoneda(montoVigente)}
        </div>
      </div>

      {estado === 'PUBLICADO' && (
        <p className="bidding-console__notice">
          La subasta abre el {formatearFecha(lote.fechaHoraApertura)}. A partir de esa hora podrás ofertar.
        </p>
      )}

      {estado === 'CERRADO' && (
        <p className="bidding-console__notice">
          {vendido
            ? `La subasta cerró el ${formatearFecha(lote.fechaHoraCierre)} y el lote se adjudicó.`
            : ofertaActual !== undefined
              ? 'La subasta cerró sin alcanzar el precio de reserva, así que el lote no se vendió.'
              : 'La subasta cerró sin ofertas.'}
        </p>
      )}

      {estado === 'RETIRADO' && (
        <p className="bidding-console__notice">La casa de subastas retiró este lote y ya no recibe ofertas.</p>
      )}

      {!noAceptaOfertas && (
        <>
          <div className={`bidding-console__timer ${urgente ? 'bidding-console__timer--urgente' : ''}`} aria-live="polite">
            <span>{urgente ? 'Últimos minutos' : 'Cierra en'}</span>
            <strong>{formatearTiempoRestante(tiempo)}</strong>
          </div>

          {!estaAutenticado ? (
            <div className="bidding-console__acceso">
              <p>Inicia sesión con tu cuenta de participante para ofertar en este lote.</p>
              <Link to="/login" className="btn-submit-bid">Iniciar sesión para ofertar</Link>
              <Link to="/registro" className="bidding-console__registro">Crear una cuenta</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bidding-console__form">
              <div className="bidding-console__min-required">
                <span>Mínimo para ofertar</span>
                <strong>{formatearMoneda(minimoRequerido)}</strong>
              </div>

              <div className="bidding-console__input-group">
                <label htmlFor="bid-input" className="bidding-console__label">
                  Tu oferta
                </label>
                <div className="bid-stepper">
                  <button
                    type="button"
                    className="bid-stepper__btn"
                    onClick={handleDecrementar}
                    disabled={montoInput <= minimoRequerido || enviando}
                    aria-label={`Bajar ${formatearMoneda(incrementoMinimo)}`}
                  >
                    −
                  </button>
                  <input
                    id="bid-input"
                    type="text"
                    inputMode="numeric"
                    className="bid-stepper__input"
                    value={formatearMoneda(montoInput)}
                    onChange={(e) => {
                      const val = parseInt(e.target.value.replace(/[^0-9]/g, ''), 10);
                      setMontoInput(isNaN(val) ? minimoRequerido : val);
                      limpiarError();
                      setErrorLocal(null);
                      setExitoMensaje(null);
                    }}
                    disabled={enviando}
                  />
                  <button
                    type="button"
                    className="bid-stepper__btn"
                    onClick={handleIncrementar}
                    disabled={enviando}
                    aria-label={`Subir ${formatearMoneda(incrementoMinimo)}`}
                  >
                    +
                  </button>
                </div>
              </div>

              {exitoMensaje && (
                <div className="bidding-console__alert-success" role="status">
                  <p><CheckCircle2 size={16} aria-hidden="true" /> {exitoMensaje}</p>
                </div>
              )}

              {mensajeErrorMostrar && (
                <div className="bidding-console__alert-error" role="alert">
                  <p>
                    <AlertTriangle size={15} />
                    <span>
                      <strong>No pudimos registrar la oferta</strong>
                      <span>{mensajeErrorMostrar}</span>
                    </span>
                  </p>
                </div>
              )}

              <button type="submit" className="btn-submit-bid" disabled={enviando}>
                <Gavel size={16} /> {enviando ? 'Enviando oferta...' : `Ofertar ${formatearMoneda(montoInput)}`}
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
};
