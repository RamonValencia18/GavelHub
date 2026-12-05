import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { borrarSesion, esAdministrador } from '../shared/sesion';

export const authGuard: CanActivateFn = (_route, state) => {
  if (esAdministrador()) {
    return true;
  }
  borrarSesion();
  return inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
