import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, RefreshCw, Trophy } from 'lucide-react';
import { useAuth } from '../../features/auth/context/AuthContext';
import { useMisVentas } from '../hooks/useMisVentas';
import { VentaCard } from '../components/VentaCard';
import { LoteCard } from '../../lotes/components/LoteCard';
import { LoteSkeletonGrid } from '../../lotes/pages/ExplorarLotesPage';
import '../../lotes/css/ExplorarLotesPage.css';

export const MisGanadosPage: React.FC = () => {
  const { estaAutenticado } = useAuth();
  const { ventas, cargando, error, recargar } = useMisVentas(estaAutenticado);

  return (
    <div className="explorar-lotes-container">
      <header className="catalog-header">
        <div>
          <span className="catalog-header__eyebrow">Tu cuenta</span>
          <h1 className="catalog-header__title">Mis lotes ganados</h1>
          <p className="catalog-header__subtitle">
            Las subastas que ganaste, cuánto pagas y hasta cuándo, y el estado de la entrega.
          </p>
        </div>
      </header>

      {/* 0. SIN SESIÓN */}
      {!estaAutenticado && (
        <div className="catalog-state catalog-state--empty">
          <h3>Inicia sesión para consultar tus adjudicaciones</h3>
          <p>Las compras adjudicadas están asociadas a tu cuenta y no se muestran públicamente.</p>
          <Link to="/login" className="btn-retry">Iniciar sesión</Link>
        </div>
      )}

      {/* 1. CARGANDO */}
      {estaAutenticado && cargando && (
        <LoteSkeletonGrid cantidad={3} />
      )}

      {/* 2. ERROR */}
      {estaAutenticado && !cargando && error && (
        <div className="catalog-state catalog-state--error">
          <div className="catalog-state__icon"><AlertTriangle size={26} /></div>
          <div className="catalog-state__copy">
            <h3>Tus lotes ganados no pudieron cargarse</h3>
            <p>{error}</p>
            <button type="button" className="btn-retry" onClick={() => void recargar()}>
              <RefreshCw size={16} />
              Reintentar
            </button>
          </div>
        </div>
      )}

      {/* 3. VACÍO */}
      {estaAutenticado && !cargando && !error && ventas.length === 0 && (
        <div className="catalog-state catalog-state--empty">
          <span className="catalog-state__icon"><Trophy size={22} /></span>
          <h3>Aún no has ganado ninguna subasta</h3>
          <p>
            Cuando una subasta se adjudique a tu cuenta, aparecerá aquí con el estado de su pago.
            Explora los lotes abiertos y haz tu primera oferta.
          </p>
          <Link to="/lotes" className="btn-retry">Explorar lotes</Link>
        </div>
      )}

      {/* 4. CON DATOS */}
      {estaAutenticado && !cargando && !error && ventas.length > 0 && (
        <div className="venta-grid">
          {ventas.map((venta) => (
            venta.lote ? (
              <LoteCard
                key={venta.id}
                lote={venta.lote}
                ventaAdjudicada={venta}
              />
            ) : (
              <VentaCard key={venta.id} venta={venta} />
            )
          ))}
        </div>
      )}
    </div>
  );
};