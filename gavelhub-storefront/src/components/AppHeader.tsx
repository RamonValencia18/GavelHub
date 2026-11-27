import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/context/AuthContext';
import { Gavel, User } from 'lucide-react';
import './AppHeader.css';

export const AppHeader: React.FC = () => {
  const { usuario, estaAutenticado, logout } = useAuth();
  const location = useLocation();

  const esRutaActiva = (ruta: string) =>
    ruta === '/lotes'
      ? location.pathname === ruta || location.pathname.startsWith('/lotes/')
      : location.pathname === ruta;

  // Formato dinámico del distintivo del usuario
  const obtenerEtiquetaUsuario = () => {
    if (usuario?.correo) {
      return usuario.correo.split('@')[0];
    }
    return 'Postor Activo';
  };

  return (
    <header className="app-header">
      <div className="app-header__container">
        <Link to="/" className="app-header__brand">
          <span className="app-header__logo"><Gavel size={18} /></span>
          <span className="app-header__title">GavelHub</span>
        </Link>
        
        <nav className="app-header__nav" aria-label="Navegación principal">
          <Link 
            to="/lotes" 
            className={`app-header__link ${esRutaActiva('/lotes') ? 'app-header__link--active' : ''}`}
            aria-current={esRutaActiva('/lotes') ? 'page' : undefined}
          >
            Explorar
          </Link>
          <Link 
            to="/seguimiento" 
            className={`app-header__link ${esRutaActiva('/seguimiento') ? 'app-header__link--active' : ''}`}
            aria-current={esRutaActiva('/seguimiento') ? 'page' : undefined}
          >
            Mis seguidos
          </Link>
          <Link 
            to="/ganados" 
            className={`app-header__link ${esRutaActiva('/ganados') ? 'app-header__link--active' : ''}`}
            aria-current={esRutaActiva('/ganados') ? 'page' : undefined}
          >
            Mis ganados
          </Link>
        </nav>

        <div className="app-header__user">
          {estaAutenticado ? (
            <div className="app-header__user-session">
              <span className="app-header__user-badge">
                <User size={15} /> {obtenerEtiquetaUsuario()}
              </span>
              <button 
                onClick={logout}
                className="app-header__logout-btn"
              >
                Cerrar sesión
              </button>
            </div>
          ) : (
            <Link 
              to="/login" 
              className="app-header__link app-header__link--login"
            >
              Iniciar sesión
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};