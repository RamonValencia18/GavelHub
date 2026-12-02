import React from 'react';
import { Search } from 'lucide-react';
import '../css/LotesFilterBar.css';

interface LotesFilterBarProps {
  busqueda: string;
  onBusquedaChange: (val: string) => void;
  filtroEstado: string;
  onFiltroEstadoChange: (estado: string) => void;
  orden: string;
  onOrdenChange: (orden: string) => void;
}

export const LotesFilterBar: React.FC<LotesFilterBarProps> = ({
  busqueda,
  onBusquedaChange,
  filtroEstado,
  onFiltroEstadoChange,
  orden,
  onOrdenChange,
}) => {
  const estados = [
    { value: 'TODOS', label: 'Todos los lotes' },
    { value: 'ABIERTO', label: 'Abiertos' },
    { value: 'PUBLICADO', label: 'Abren pronto' },
    { value: 'CERRADO', label: 'Cerrados' },
  ];

  return (
    <div className="catalog-filters">
      <div className="catalog-filters__search-row">
        <label className="catalog-filters__search">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            className="catalog-filters__input"
            placeholder="Buscar por nombre o descripción"
            aria-label="Buscar lotes por nombre o descripción"
            value={busqueda}
            onChange={(e) => onBusquedaChange(e.target.value)}
          />
        </label>

        <select
          className="catalog-filters__select"
          aria-label="Ordenar lotes"
          value={orden}
          onChange={(e) => onOrdenChange(e.target.value)}
        >
          <option value="proximo">Cierre más próximo</option>
          <option value="precio-menor">Precio: menor a mayor</option>
          <option value="precio-mayor">Precio: mayor a menor</option>
        </select>
      </div>

      <div className="catalog-filters__chips">
        {estados.map((est) => (
          <button
            key={est.value}
            type="button"
            className={`chip ${filtroEstado === est.value ? 'chip--active' : ''}`}
            aria-pressed={filtroEstado === est.value}
            onClick={() => onFiltroEstadoChange(est.value)}
          >
            {est.label}
          </button>
        ))}
      </div>
    </div>
  );
};