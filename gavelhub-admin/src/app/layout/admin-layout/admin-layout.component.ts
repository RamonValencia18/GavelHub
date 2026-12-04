import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
    selector: 'app-admin-layout',
    standalone: true,
    imports: [RouterOutlet, RouterLink, RouterLinkActive],
    templateUrl: './admin-layout.component.html',
    styleUrls: ['./admin-layout.component.css'],
})
export class AdminLayoutComponent {
    private router = inject(Router);

    correo = this.leerCorreo();

    cerrarSesion(): void {
        localStorage.removeItem('gavelhub_admin_token');
        this.router.navigate(['/login'], { replaceUrl: true });
    }

    private leerCorreo(): string {
        const token = localStorage.getItem('gavelhub_admin_token');
        if (!token) return '';
        try {
            const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
            const payload = JSON.parse(atob(base64));
            return payload?.correo ?? '';
        } catch {
            return '';
        }
    }
}
