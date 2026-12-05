import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { MonitorMartilleroGridComponent } from './ofertas/components/monitor-martillo-grid/monitor-martillo-grid.component';
import { LotesAdminListaComponent } from './lotes/components/lotes-admin-lista/lotes-admin-lista.component';
import { LoteEditarRetirarComponent } from './lotes/components/lote-editar-retirar/lote-editar-retirar.component';
import { LoteRegistrarComponent } from './lotes/components/lote-registrar-lote/lote-registrar.component';
import { LoteProgramarSubastaComponent } from './lotes/components/lote-programar-subasta/lote-programar-subasta.component';
import { AdminLayoutComponent } from './layout/admin-layout/admin-layout.component';
import { ResumenComponent } from './resumen/resumen.component';
import { HistorialOfertasComponent } from './ofertas/components/historial-ofertas/historial-ofertas.component';
import { UsuariosComponent } from './usuarios/usuarios.component';
import { NoEncontradoComponent } from './shared/no-encontrado/no-encontrado.component';
import { authGuard } from './guards/auth.guard';
import { cambiosSinGuardarGuard } from './guards/cambios-sin-guardar.guard';
import { VentasComponent } from './ventas/ventas.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  { path: 'login', component: LoginComponent },

  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    children: [
      { path: '', redirectTo: 'resumen', pathMatch: 'full' },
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
      { path: 'resumen', component: ResumenComponent },
      { path: 'ofertas', component: HistorialOfertasComponent },
      { path: 'ventas', component: VentasComponent },
      { path: 'usuarios', component: UsuariosComponent },
      { path: '**', component: NoEncontradoComponent },
    ],
  },

  { path: '**', redirectTo: 'login' },
];
