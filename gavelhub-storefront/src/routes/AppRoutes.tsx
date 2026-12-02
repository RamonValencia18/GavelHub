import React from 'react';
import { Link, Routes, Route, Navigate } from 'react-router-dom';
import { ExplorarLotesPage } from '../lotes/pages/ExplorarLotesPage';
import { DetalleLotePage } from '../lotes/pages/DetalleLotePage';
import { LoginPage } from '../usuarios/pages/LoginPage';
import { RegistroPage } from '../usuarios/pages/RegistroPage';
import { MisSeguidosPage } from '../lotes/pages/MisSeguidosPage';
import { MisGanadosPage } from '../ventas/pages/MisGanadosPage';
import { ProtectedRoute } from '../usuarios/components/ProtectedRoute';
import './NotFoundPage.css';

const NotFoundPage: React.FC = () => (
  <section className="not-found-page" aria-labelledby="not-found-title">
    <span className="not-found-page__code">404</span>
    <h1 id="not-found-title">Página no encontrada</h1>
    <p>La dirección no corresponde a ningún lote o sección disponible.</p>
    <Link to="/lotes" className="not-found-page__action">Volver al catálogo</Link>
  </section>
);

export const AppRoutes: React.FC = () => (
  <Routes>
    <Route path="/" element={<Navigate to="/lotes" replace />} />
    <Route path="/lotes" element={<ExplorarLotesPage />} />
    <Route path="/lotes/:id" element={<DetalleLotePage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/registro" element={<RegistroPage />} />
    <Route
      path="/seguimiento"
      element={
        <ProtectedRoute>
          <MisSeguidosPage />
        </ProtectedRoute>
      }
    />
    <Route
      path="/ganados"
      element={
        <ProtectedRoute>
          <MisGanadosPage />
        </ProtectedRoute>
      }
    />
    <Route path="*" element={<NotFoundPage />} />
  </Routes>
);
