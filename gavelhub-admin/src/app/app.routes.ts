import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { MonitorMartilleroGridComponent } from './ofertas/components/monitor-martillo-grid/monitor-martillo-grid.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  { path: 'login', component: LoginComponent },

  {
    path: 'admin/monitor',
    component: MonitorMartilleroGridComponent,
    canActivate: [authGuard],
  },

  { path: '**', redirectTo: 'login' },
];