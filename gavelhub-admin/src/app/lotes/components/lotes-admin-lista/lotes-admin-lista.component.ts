import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { IconoComponent } from '../../../shared/icono/icono.component';
import { PaginadorComponent } from '../../../shared/paginador/paginador.component';
import { AdminLotesService } from '../../services/admin-lotes.service';
import { EstadoLote, LoteAdmin, ResultadoCierreLote } from '../../models/lote-admin.model';
import { LoteCerrarModalComponent } from '../lote-cerrar-modal/lote-cerrar-modal.component';

type Filtro = 'TODOS' | 'POR_CERRAR' | EstadoLote;

const ORDEN_ESTADO: Record<EstadoLote, number> = {
    ABIERTO: 0,
    PUBLICADO: 1,
    BORRADOR: 2,
    CERRADO: 3,
    RETIRADO: 4,
};

@Component({
    selector: 'app-lotes-admin-lista',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterModule, LoteCerrarModalComponent, IconoComponent, PaginadorComponent],
    templateUrl: './lotes-admin-lista.component.html',
    styleUrls: ['../../../shared/estilos/panel.css', './lotes-admin-lista.component.css'],
})
export class LotesAdminListaComponent implements OnInit, OnDestroy {
    lotes: LoteAdmin[] = [];
    cargando = true;
    error: string | null = null;

    busqueda = '';
    filtro: Filtro = 'TODOS';
    pagina = 1;
    readonly porPagina = 15;
    ahora = Date.now();

    loteParaCerrar: LoteAdmin | null = null;
    avisoOperacion: string | null = null;

    readonly filtros: { valor: Filtro; nombre: string }[] = [
        { valor: 'TODOS', nombre: 'Todos' },
        { valor: 'POR_CERRAR', nombre: 'Por cerrar' },
        { valor: 'ABIERTO', nombre: 'En curso' },
        { valor: 'PUBLICADO', nombre: 'Programados' },
        { valor: 'BORRADOR', nombre: 'Borradores' },
        { valor: 'CERRADO', nombre: 'Cerrados' },
        { valor: 'RETIRADO', nombre: 'Retirados' },
    ];

    private reloj?: ReturnType<typeof setInterval>;

    constructor(
        private adminLotesService: AdminLotesService,
        private route: ActivatedRoute,
        private cd: ChangeDetectorRef
    ) { }

    ngOnInit(): void {
        const estado = this.route.snapshot.queryParamMap.get('estado') as Filtro | null;
        if (estado && this.filtros.some((f) => f.valor === estado)) this.filtro = estado;
        this.cargarLotes();
        // Refresca los tiempos restantes cada 30 segundos
        this.reloj = setInterval(() => {
            this.ahora = Date.now();
            this.cd.detectChanges();
        }, 30000);
    }

    ngOnDestroy(): void {
        clearInterval(this.reloj);
    }

    cargarLotes(): void {
        this.cargando = true;
        this.error = null;

        this.adminLotesService
            .listarLotes()
            .pipe(
                finalize(() => {
                    this.cargando = false;
                    this.ahora = Date.now();
                    this.cd.detectChanges();
                })
            )
            .subscribe({
                next: (data) => {
                    this.lotes = data;
                },
                error: (err: Error) => {
                    this.error = err.message || 'No fue posible cargar los lotes.';
                },
            });
    }

    elegirFiltro(filtro: Filtro): void {
        this.filtro = filtro;
        this.pagina = 1;
    }

    private coincide(lote: LoteAdmin, filtro: Filtro): boolean {
        if (filtro === 'TODOS') return true;
        if (filtro === 'POR_CERRAR') return this.cierreVencido(lote);
        return lote.estado === filtro;
    }

    cuenta(filtro: Filtro): number {
        return this.lotes.filter((lote) => this.coincide(lote, filtro)).length;
    }

    get lotesFiltrados(): LoteAdmin[] {
        const texto = this.busqueda.trim().toLowerCase();
        return this.lotes
            .filter((lote) => this.coincide(lote, this.filtro))
            .filter((lote) => !texto || lote.descripcion.toLowerCase().includes(texto) || lote.id.startsWith(texto))
            .sort((a, b) => this.prioridad(a) - this.prioridad(b) || this.fechaOrden(a, b));
    }

    get paginaActual(): LoteAdmin[] {
        const inicio = (this.pagina - 1) * this.porPagina;
        return this.lotesFiltrados.slice(inicio, inicio + this.porPagina);
    }

    // Primero lo que requiere acción, luego lo demás por estado
    private prioridad(lote: LoteAdmin): number {
        return this.cierreVencido(lote) ? -1 : ORDEN_ESTADO[lote.estado];
    }

    private fechaOrden(a: LoteAdmin, b: LoteAdmin): number {
        const ms = (f: string | Date | null) => (f ? new Date(f).getTime() : 0);
        if (a.estado === 'ABIERTO') return ms(a.fechaHoraCierre) - ms(b.fechaHoraCierre);
        if (a.estado === 'PUBLICADO') return ms(a.fechaHoraApertura) - ms(b.fechaHoraApertura);
        return ms(b.fechaHoraCierre) - ms(a.fechaHoraCierre);
    }

    ofertasValidas(lote: LoteAdmin) {
        return (lote.ofertas ?? []).filter((o) => o.estado === 'ACEPTADA' || o.estado === 'SUPERADA');
    }

    ofertaMayor(lote: LoteAdmin): number | null {
        const validas = this.ofertasValidas(lote);
        return validas.length ? Math.max(...validas.map((o) => o.cantidad)) : null;
    }

    // El listado no trae la venta, se deduce si la oferta más alta alcanzó la reserva
    vendido(lote: LoteAdmin): boolean {
        const mayor = this.ofertaMayor(lote);
        return lote.estado === 'CERRADO' && (!!lote.venta || (mayor !== null && mayor >= lote.precioReserva));
    }

    cierreVencido(lote: LoteAdmin): boolean {
        return lote.estado === 'ABIERTO' && !!lote.fechaHoraCierre && new Date(lote.fechaHoraCierre).getTime() <= this.ahora;
    }

    tiempoHasta(fecha: string | Date | null): string {
        if (!fecha) return '';
        const min = Math.max(0, Math.round((new Date(fecha).getTime() - this.ahora) / 60000));
        const dias = Math.floor(min / 1440);
        const horas = Math.floor((min % 1440) / 60);
        if (dias > 0) return `${dias} d ${horas} h`;
        if (horas > 0) return `${horas} h ${min % 60} min`;
        return `${min} min`;
    }

    etiquetaEstado(lote: LoteAdmin): { nombre: string; clase: string } {
        switch (lote.estado) {
            case 'BORRADOR': return { nombre: 'Borrador', clase: 'etiqueta--gris' };
            case 'PUBLICADO': return { nombre: 'Programado', clase: 'etiqueta--azul' };
            case 'ABIERTO': return this.cierreVencido(lote)
                ? { nombre: 'Por cerrar', clase: 'etiqueta--ambar' }
                : { nombre: 'En curso', clase: 'etiqueta--verde' };
            case 'CERRADO': return this.vendido(lote)
                ? { nombre: 'Vendido', clase: 'etiqueta--navy' }
                : { nombre: 'Sin vender', clase: 'etiqueta--gris' };
            case 'RETIRADO': return { nombre: 'Retirado', clase: 'etiqueta--rojo' };
        }
    }

    puedeProgramar(lote: LoteAdmin): boolean {
        const yaAbrio = !!lote.fechaHoraApertura && new Date(lote.fechaHoraApertura).getTime() <= this.ahora;
        return lote.estado === 'BORRADOR' || (lote.estado === 'PUBLICADO' && !yaAbrio && this.ofertasValidas(lote).length === 0);
    }

    puedeCerrar(lote: LoteAdmin): boolean {
        return lote.estado === 'ABIERTO' || lote.estado === 'PUBLICADO';
    }

    puedeEditarORetirar(lote: LoteAdmin): boolean {
        return lote.estado !== 'CERRADO' && lote.estado !== 'RETIRADO';
    }

    tieneHistorial(lote: LoteAdmin): boolean {
        return lote.estado !== 'BORRADOR' && (lote.ofertas?.length ?? 0) > 0;
    }

    abrirModalCierre(lote: LoteAdmin): void {
        this.avisoOperacion = null;
        this.loteParaCerrar = lote;
    }

    alCompletarCierre(resultado: ResultadoCierreLote): void {
        this.loteParaCerrar = null;
        this.avisoOperacion = resultado.adjudicado
            ? `Lote cerrado y adjudicado por $${resultado.montoFinal?.toLocaleString('es-MX')} MXN.`
            : `Lote cerrado sin vender. ${resultado.motivo || 'No alcanzó el precio de reserva.'}`;
        this.cargarLotes();
    }
}
