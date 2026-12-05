import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconoComponent } from '../../shared/icono/icono.component';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { finalize } from 'rxjs';
import { environment } from '../../../enviroments/enviroment';
import { esAdministrador, guardarSesion } from '../../shared/sesion';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, IconoComponent],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  correo: string = '';
  password: string = '';
  cargando: boolean = false;
  errorMensaje: string | null = null;

  private readonly apiUrl = `${environment.apiUrl || 'http://localhost:3000'}/auth/login`;

  constructor(
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute,
    private cd: ChangeDetectorRef
  ) {}

  onSubmit(): void {
    if (!this.correo || !this.password) {
      this.errorMensaje = 'Por favor complete las credenciales.';
      return;
    }

    this.cargando = true;
    this.errorMensaje = null;

    this.http.post<any>(this.apiUrl, { correo: this.correo, password: this.password }).pipe(
      finalize(() => this.cd.detectChanges())
    ).subscribe({
      next: (res) => {
        const token = res?.datos?.accessToken || res?.accessToken;

        this.cargando = false;
        if (!token) {
          this.errorMensaje = 'Respuesta de autenticación no válida.';
          return;
        }
        if (!esAdministrador(token)) {
          this.errorMensaje = 'Esta cuenta no tiene permisos de administrador.';
          return;
        }
        guardarSesion(token);
        const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/admin/resumen';
        this.router.navigateByUrl(returnUrl);
      },
      error: (err) => {
        this.cargando = false;
        if (err.status === 401 || err.status === 400) {
          this.errorMensaje = 'Credenciales administrativas inválidas.';
        } else {
          this.errorMensaje = 'No se pudo conectar con el servidor central.';
        }
      },
    });
  }
}