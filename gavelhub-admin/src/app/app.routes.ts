import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { MonitorMartilleroGridComponent } from './ofertas/components/monitor-martillo-grid/monitor-martillo-grid.component';
import { LotesAdminListaComponent } from './lotes/components/lotes-admin-lista/lotes-admin-lista.component';
import { LoteEditarRetirarComponent } from './lotes/components/lote-editar-retirar/lote-editar-retirar.component';
import { LoteRegistrarComponent } from './lotes/components/lote-registrar-lote/lote-registrar.component';
import { LoteProgramarSubastaComponent } from './lotes/components/lote-programar-subasta/lote-programar-subasta.component';
import { AdminLayoutComponent } from './layout/admin-layout/admin-layout.component';
import { EnConstruccionComponent } from './shared/en-construccion/en-construccion.component';
import { authGuard } from './guards/auth.guard';
import { cambiosSinGuardarGuard } from './guards/cambios-sin-guardar.guard';
import { VentasAdminListaComponent } from './ventas/components/ventas-admin-lista/ventas-admin-lista.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  { path: 'login', component: LoginComponent },

  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    children: [
      { path: '', redirectTo: 'lotes', pathMatch: 'full' },
      { path: 'monitor', component: MonitorMartilleroGridComponent },
      { path: 'lotes', component: LotesAdminListaComponent },
      {
        path: 'lotes/agregar',
        component: LoteRegistrarComponent,
        canDeactivate: [cambiosSinGuardarGuard],
      },
      {
        path: 'lotes/:id/programar',
        component: LoteProgramarSubastaComponent,
        canDeactivate: [cambiosSinGuardarGuard],
      },
      {
        path: 'lotes/:id/gestionar',
        component: LoteEditarRetirarComponent,
        canDeactivate: [cambiosSinGuardarGuard],
      },
      {
        path: 'resumen',
        component: EnConstruccionComponent,
      },
      {
        path: 'ofertas',
        component: EnConstruccionComponent,
      },
      {
        path: 'ventas',
        component: VentasAdminListaComponent,
      },
      {
        path: 'usuarios',
        component: EnConstruccionComponent,
      },
    ],
  },

  { path: '**', redirectTo: 'login' },
];
