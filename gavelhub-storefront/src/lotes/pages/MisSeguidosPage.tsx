import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Search } from 'lucide-react';
import { LoteCard } from '../components/LoteCard';
import type { Lote } from '../types/lote';
import '../css/ExplorarLotesPage.css';

const CLAVE_SEGUIDOS = 'gavelhub_seguidos';

function leerSeguidos(): { lotes: Lote[]; hayIdsAntiguos: boolean } {
  try {
    const guardados: unknown = JSON.parse(localStorage.getItem(CLAVE_SEGUIDOS) || '[]');
    if (!Array.isArray(guardados)) return { lotes: [], hayIdsAntiguos: false };

    const lotes = guardados.filter(
      (item): item is Lote => typeof item === 'object' && item !== null && 'id' in item,
    );
    const hayIdsAntiguos = guardados.some((item) => typeof item === 'string');
    return { lotes, hayIdsAntiguos };
  } catch {
    return { lotes: [], hayIdsAntiguos: false };
  }
}

export const MisSeguidosPage: React.FC = () => {
  const navigate = useNavigate();
  const [seguimientoInicial] = useState(leerSeguidos);
  const [lotes, setLotes] = useState<Lote[]>(seguimientoInicial.lotes);

  const quitar = (id: string) => {
    const siguientes = lotes.filter((lote) => lote.id !== id);
    localStorage.setItem(CLAVE_SEGUIDOS, JSON.stringify(siguientes));
    setLotes(siguientes);
  };

  return (
    <div className="explorar-lotes-container">
      <header className="catalog-header">
        <span className="catalog-header__eyebrow">Colección personal</span>
        <h1 className="catalog-header__title">Mis lotes seguidos</h1>
        <p className="catalog-header__subtitle">
          Tus lotes guardados en este dispositivo, disponibles incluso sin consultar el servicio.
        </p>
      </header>

      {lotes.length === 0 && (
        <div className="catalog-state catalog-state--empty">
          <span className="catalog-state__icon"><Heart size={22} /></span>
          <h3>No tienes lotes guardados</h3>
          <p>
            {seguimientoInicial.hayIdsAntiguos
              ? 'Tus favoritos anteriores solo guardaban identificadores. Abre el catálogo para actualizar su información y vuelve a seguir los lotes que quieras conservar aquí.'
              : 'Cuando sigas un lote desde el catálogo, aparecerá aquí guardado en este dispositivo.'}
          </p>
          <Link to="/lotes" className="btn-retry">Explorar lotes</Link>
        </div>
      )}

      {lotes.length > 0 && (
        <>
          <p className="catalog-results-note">
            {lotes.length} {lotes.length === 1 ? 'lote guardado' : 'lotes guardados'}
          </p>
          <div className="lot-grid">
            {lotes.map((lote) => (
              <LoteCard
                key={lote.id}
                lote={lote}
                esFavorito
                onVerDetalle={(id) => navigate(`/lotes/${id}`)}
                onToggleFavorito={quitar}
              />
            ))}
          </div>
        </>
      )}

      {lotes.length > 0 && (
        <Link className="catalog-secondary-action" to="/lotes">
          <Search size={16} /> Buscar más lotes
        </Link>
      )}
    </div>
  );
};
