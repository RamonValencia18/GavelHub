import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, HostListener, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Observable, finalize, switchMap, of } from 'rxjs';
import { IconoComponent } from '../shared/icono/icono.component';
import { PaginadorComponent } from '../shared/paginador/paginador.component';
import { AdminVentasService } from './admin-ventas.service';
import { AdminUsuariosService } from '../usuarios/admin-usuarios.service';
import { VentaAdmin } from './venta-admin.model';

type FiltroVenta = 'TODAS' | 'PENDIENTE' | 'POR_ENTREGAR' | 'ENTREGADA' | 'INCUMPLIDO';
type Accion = 'PAGO' | 'ENTREGA' | 'INCUMPLIDO' | 'REASIGNAR';

@Component({
    selector: 'app-ventas',
    standalone: true,
    imports: [CommonModule, FormsModule, IconoComponent, PaginadorComponent],
    templateUrl: './ventas.component.html',
    styleUrls: ['../shared/estilos/panel.css', './ventas.component.css'],
})
export class VentasComponent implements OnInit {
    ventas: VentaAdmin[] = [];
    cargando = true;
    error: string | null = null;
    busqueda = '';
    filtro: FiltroVenta = 'TODAS';
    pagina = 1;
    readonly porPagina = 10;

    venta: VentaAdmin | null = null;
    accion: Accion | null = null;
    bloquear = false;
    motivoBloqueo = '';
    errorMotivo: string | null = null;
    procesando = false;
    errorAccion: string | null = null;
    mensajeExito: string | null = null;

    readonly filtros: { valor: FiltroVenta; nombre: string }[] = [
        { valor: 'TODAS', nombre: 'Todas' },
        { valor: 'PENDIENTE', nombre: 'Pago pendiente' },
        { valor: 'POR_ENTREGAR', nombre: 'Por entregar' },
        { valor: 'ENTREGADA', nombre: 'Entregadas' },
        { valor: 'INCUMPLIDO', nombre: 'Incumplidas' },
    ];

    readonly textos: Record<Accion, { titulo: string; texto: string; boton: string; peligro: boolean }> = {
        PAGO: { titulo: 'Registrar pago', texto: 'Confirma que el ganador pagó el monto final del lote.', boton: 'Registrar pago', peligro: false },
        ENTREGA: { titulo: 'Registrar entrega', texto: 'Confirma que el lote ya se entregó al ganador.', boton: 'Registrar entrega', peligro: false },
        INCUMPLIDO: { titulo: 'Marcar como incumplido', texto: 'El ganador no pagó dentro del plazo. Después podrás ofrecer el lote a la siguiente oferta más alta. Esta acción no se puede deshacer.', boton: 'Marcar incumplido', peligro: true },
        REASIGNAR: { titulo: 'Ofrecer a la siguiente oferta', texto: 'El lote pasará al participante con la siguiente oferta más alta que alcance la reserva y quedará pendiente de pago. Esta acción no se puede deshacer.', boton: 'Ofrecer lote', peligro: false },
    };

    constructor(
        private ventasService: AdminVentasService,
        private usuariosService: AdminUsuariosService,
        private route: ActivatedRoute,
        private cd: ChangeDetectorRef
    ) { }

    ngOnInit(): void {
        const filtro = this.route.snapshot.queryParamMap.get('filtro') as FiltroVenta | null;
        if (filtro && this.filtros.some((f) => f.valor === filtro)) this.filtro = filtro;
        this.cargar();
    }

    cargar(): void {
        this.cargando = true;
        this.error = null;
        this.ventasService.listar().pipe(
            finalize(() => {
                this.cargando = false;
                this.cd.detectChanges();
            })
        ).subscribe({
            next: (ventas) => (this.ventas = ventas),
            error: (err: Error) => (this.error = err.message),
        });
    }

    cuenta(filtro: FiltroVenta): number {
        return this.ventas.filter((v) => this.coincide(v, filtro)).length;
    }

    get filtradas(): VentaAdmin[] {
        const texto = this.busqueda.trim().toLowerCase();
        return this.ventas.filter(
            (v) =>
                this.coincide(v, this.filtro) &&
                (!texto || v.lote.descripcion.toLowerCase().includes(texto) || v.usuario.correo.toLowerCase().includes(texto))
        );
    }

    get paginaActual(): VentaAdmin[] {
        const inicio = (this.pagina - 1) * this.porPagina;
        return this.filtradas.slice(inicio, inicio + this.porPagina);
    }

    elegirFiltro(filtro: FiltroVenta): void {
        this.filtro = filtro;
        this.pagina = 1;
    }

    pagoVencido(v: VentaAdmin): boolean {
        return v.estadoPago === 'PENDIENTE' && !!v.fechaLimitePago && new Date(v.fechaLimitePago) < new Date();
    }

    estadoVenta(v: VentaAdmin): { nombre: string; clase: string } {
        if (v.estadoPago === 'INCUMPLIDO') return { nombre: 'Incumplido', clase: 'etiqueta--rojo' };
        if (v.estadoPago === 'PENDIENTE') return { nombre: 'Pago pendiente', clase: 'etiqueta--ambar' };
        if (v.estadoPago === 'PAGADO' && !v.entregado) return { nombre: 'Pagado, por entregar', clase: 'etiqueta--azul' };
        if (v.estadoPago === 'PAGADO') return { nombre: 'Entregado', clase: 'etiqueta--verde' };
        return { nombre: v.estadoPago, clase: 'etiqueta--gris' };
    }

    abrir(venta: VentaAdmin, accion: Accion): void {
        this.venta = venta;
        this.accion = accion;
        this.bloquear = false;
        this.motivoBloqueo = '';
        this.errorMotivo = null;
        this.errorAccion = null;
    }

    cerrar(): void {
        if (!this.procesando) {
            this.venta = null;
            this.accion = null;
        }
    }

    @HostListener('document:keydown.escape')
    alPresionarEscape(): void {
        this.cerrar();
    }

    confirmar(): void {
        if (!this.venta || !this.accion) return;
        if (this.accion === 'INCUMPLIDO' && this.bloquear && this.motivoBloqueo.trim().length < 10) {
            this.errorMotivo = 'Escribe un motivo de bloqueo de al menos 10 caracteres.';
            return;
        }
        const venta = this.venta;
        const accion = this.accion;
        const peticiones: Record<Accion, () => Observable<VentaAdmin>> = {
            PAGO: () => this.ventasService.registrarPago(venta.id),
            ENTREGA: () => this.ventasService.registrarEntrega(venta.id),
            INCUMPLIDO: () => this.ventasService.marcarIncumplida(venta.id),
            REASIGNAR: () => this.ventasService.ofrecerASiguiente(venta.id),
        };

        this.procesando = true;
        this.errorAccion = null;
        peticiones[accion]().pipe(
            switchMap((actualizada) =>
                accion === 'INCUMPLIDO' && this.bloquear
                    ? this.usuariosService.cambiarBloqueo(venta.usuario.id, true, this.motivoBloqueo.trim()).pipe(switchMap(() => of(actualizada)))
                    : of(actualizada)
            ),
            finalize(() => {
                this.procesando = false;
                this.cd.detectChanges();
            })
        ).subscribe({
            next: () => {
                this.mensajeExito = this.mensajeDe(accion);
                this.venta = null;
                this.accion = null;
                this.cargar();
            },
            error: (err: Error) => (this.errorAccion = err.message),
        });
    }

    private mensajeDe(accion: Accion): string {
        return {
            PAGO: 'El pago quedó registrado.',
            ENTREGA: 'La entrega quedó registrada.',
            INCUMPLIDO: this.bloquear ? 'La venta quedó como incumplida y el participante fue bloqueado.' : 'La venta quedó como incumplida.',
            REASIGNAR: 'El lote se ofreció a la siguiente oferta más alta y quedó pendiente de pago.',
        }[accion];
    }

    private coincide(v: VentaAdmin, filtro: FiltroVenta): boolean {
        switch (filtro) {
            case 'PENDIENTE': return v.estadoPago === 'PENDIENTE';
            case 'POR_ENTREGAR': return v.estadoPago === 'PAGADO' && !v.entregado;
            case 'ENTREGADA': return v.estadoPago === 'PAGADO' && v.entregado;
            case 'INCUMPLIDO': return v.estadoPago === 'INCUMPLIDO';
            default: return true;
        }
    }
}
