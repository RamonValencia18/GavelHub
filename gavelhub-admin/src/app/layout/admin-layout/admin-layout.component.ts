import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { borrarSesion, leerSesion } from '../../shared/sesion';

@Component({
    selector: 'app-admin-layout',
    standalone: true,
    imports: [RouterOutlet, RouterLink, RouterLinkActive],
    templateUrl: './admin-layout.component.html',
    styleUrls: ['./admin-layout.component.css'],
})
export class AdminLayoutComponent {
    private router = inject(Router);

    correo = leerSesion()?.correo ?? '';

    cerrarSesion(): void {
        borrarSesion();
        this.router.navigate(['/login'], { replaceUrl: true });
    }

}
