import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, HostListener, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { IconoComponent } from '../shared/icono/icono.component';
import { PaginadorComponent } from '../shared/paginador/paginador.component';
import { AdminUsuariosService } from './admin-usuarios.service';
import { UsuarioAdmin } from './usuario-admin.model';

type FiltroUsuario = 'TODOS' | 'ACTIVOS' | 'BLOQUEADOS' | 'INCUMPLIDOS' | 'ADMIN';

@Component({
    selector: 'app-usuarios',
    standalone: true,
    imports: [CommonModule, FormsModule, IconoComponent, PaginadorComponent],
    templateUrl: './usuarios.component.html',
    styleUrls: ['../shared/estilos/panel.css', './usuarios.component.css'],
})
export class UsuariosComponent implements OnInit {
    usuarios: UsuarioAdmin[] = [];
    cargando = true;
    error: string | null = null;
    busqueda = '';
    filtro: FiltroUsuario = 'TODOS';
    pagina = 1;
    readonly porPagina = 12;

    seleccionado: UsuarioAdmin | null = null;
    motivo = '';
    errorMotivo: string | null = null;
    procesando = false;
    errorAccion: string | null = null;
    mensajeExito: string | null = null;

    readonly filtros: { valor: FiltroUsuario; nombre: string }[] = [
        { valor: 'TODOS', nombre: 'Todos' },
        { valor: 'ACTIVOS', nombre: 'Activos' },
        { valor: 'BLOQUEADOS', nombre: 'Bloqueados' },
        { valor: 'INCUMPLIDOS', nombre: 'Con incumplimientos' },
        { valor: 'ADMIN', nombre: 'Administradores' },
    ];

    constructor(private usuariosService: AdminUsuariosService, private cd: ChangeDetectorRef) { }

    ngOnInit(): void {
        this.cargar();
    }

    cargar(): void {
        this.cargando = true;
        this.error = null;
        this.usuariosService.listar().pipe(
            finalize(() => {
                this.cargando = false;
                this.cd.detectChanges();
            })
        ).subscribe({
            next: (usuarios) => (this.usuarios = usuarios),
            error: (err: Error) => (this.error = err.message),
        });
    }

    cuenta(filtro: FiltroUsuario): number {
        return this.usuarios.filter((u) => this.coincide(u, filtro)).length;
    }

    get filtrados(): UsuarioAdmin[] {
        const texto = this.busqueda.trim().toLowerCase();
        return this.usuarios.filter((u) => this.coincide(u, this.filtro) && (!texto || u.correo.toLowerCase().includes(texto)));
    }

    get paginaActual(): UsuarioAdmin[] {
        const inicio = (this.pagina - 1) * this.porPagina;
        return this.filtrados.slice(inicio, inicio + this.porPagina);
    }

    elegirFiltro(filtro: FiltroUsuario): void {
        this.filtro = filtro;
        this.pagina = 1;
    }

    abrir(usuario: UsuarioAdmin): void {
        this.seleccionado = usuario;
        this.motivo = '';
        this.errorMotivo = null;
        this.errorAccion = null;
        if (!usuario.bloqueado) {
            setTimeout(() => document.getElementById('motivo-bloqueo')?.focus());
        }
    }

    cerrar(): void {
        if (!this.procesando) this.seleccionado = null;
    }

    @HostListener('document:keydown.escape')
    alPresionarEscape(): void {
        this.cerrar();
    }

    confirmar(): void {
        const usuario = this.seleccionado;
        if (!usuario) return;
        const bloquear = !usuario.bloqueado;
        if (bloquear && this.motivo.trim().length < 10) {
            this.errorMotivo = 'Escribe un motivo de al menos 10 caracteres.';
            return;
        }
        this.procesando = true;
        this.errorAccion = null;
        this.usuariosService.cambiarBloqueo(usuario.id, bloquear, this.motivo.trim()).pipe(
            finalize(() => {
                this.procesando = false;
                this.cd.detectChanges();
            })
        ).subscribe({
            next: (actualizado) => {
                this.usuarios = this.usuarios.map((u) => (u.id === actualizado.id ? actualizado : u));
                this.mensajeExito = bloquear
                    ? `${actualizado.correo} quedó bloqueado y ya no puede ofertar.`
                    : `${actualizado.correo} quedó desbloqueado.`;
                this.seleccionado = null;
            },
            error: (err: Error) => (this.errorAccion = err.message),
        });
    }

    private coincide(u: UsuarioAdmin, filtro: FiltroUsuario): boolean {
        switch (filtro) {
            case 'ACTIVOS': return u.rol === 'USER' && !u.bloqueado;
            case 'BLOQUEADOS': return u.bloqueado;
            case 'INCUMPLIDOS': return u.pagosIncumplidos > 0;
            case 'ADMIN': return u.rol === 'ADMIN';
            default: return true;
        }
    }
}
