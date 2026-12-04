import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { MonitorMartilleroGridComponent } from './ofertas/components/monitor-martillo-grid/monitor-martillo-grid.component';
import { LotesAdminListaComponent } from './lotes/components/lotes-admin-lista/lotes-admin-lista.component';
import { LoteEditarRetirarComponent } from './lotes/components/lote-editar-retirar/lote-editar-retirar.component';
import { authGuard } from './guards/auth.guard';
import { cambiosSinGuardarGuard } from './guards/cambios-sin-guardar.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  { path: 'login', component: LoginComponent },

  {
    path: 'admin/monitor',
    component: MonitorMartilleroGridComponent,
    canActivate: [authGuard],
  },
  {
    path: 'admin/lotes',
    component: LotesAdminListaComponent,
    canActivate: [authGuard],
  },
  {
    path: 'admin/lotes/:id/gestionar',
    component: LoteEditarRetirarComponent,
    canActivate: [authGuard],
    canDeactivate: [cambiosSinGuardarGuard],
  },
  { path: '**', redirectTo: 'login' },
];