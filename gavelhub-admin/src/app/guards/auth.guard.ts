import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const token = localStorage.getItem('gavelhub_admin_token');

  if (token) {
    return true; // Usuario autenticado, permite el acceso
  }

  // Sin token: redirige al inicio de sesión guardando la ruta intentada
  router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
  return false;
};