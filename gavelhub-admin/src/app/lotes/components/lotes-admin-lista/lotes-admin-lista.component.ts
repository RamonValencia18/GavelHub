import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconoComponent } from '../../../shared/icono/icono.component';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { PaginadorComponent } from '../../../shared/paginador/paginador.component';
import { finalize } from 'rxjs/operators';
import { AdminLotesService } from '../../services/admin-lotes.service';
import { EstadoLote, LoteAdmin, ResultadoCierreLote } from '../../models/lote-admin.model';
import { LoteCerrarModalComponent } from '../lote-cerrar-modal/lote-cerrar-modal.component';

@Component({
    selector: 'app-lotes-admin-lista',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterModule, LoteCerrarModalComponent, IconoComponent, PaginadorComponent],
    templateUrl: './lotes-admin-lista.component.html',
    styleUrls: ['./lotes-admin-lista.component.css'],
})
export class LotesAdminListaComponent implements OnInit {
    lotes: LoteAdmin[] = [];
    cargando = true;
    error: string | null = null;

    busqueda = '';
    filtroEstado: 'TODOS' | EstadoLote = 'TODOS';
    pagina = 1;
    readonly porPagina = 12;

    loteParaCerrar: LoteAdmin | null = null;
    avisoOperacion: string | null = null;

    constructor(
        private adminLotesService: AdminLotesService,
        private route: ActivatedRoute,
        private cd: ChangeDetectorRef
    ) { }

    ngOnInit(): void {
        const estado = this.route.snapshot.queryParamMap.get('estado') as EstadoLote | null;
        if (estado) this.filtroEstado = estado;
        this.cargarLotes();
    }

    get paginaActual(): LoteAdmin[] {
        const inicio = (this.pagina - 1) * this.porPagina;
        return this.lotesFiltrados.slice(inicio, inicio + this.porPagina);
    }

    puedeProgramar(lote: LoteAdmin): boolean {
        const yaAbrio = !!lote.fechaHoraApertura && new Date(lote.fechaHoraApertura) <= new Date();
        return lote.estado === 'BORRADOR' || (lote.estado === 'PUBLICADO' && !yaAbrio && this.contarOfertasActivas(lote) === 0);
    }

    tieneHistorial(lote: LoteAdmin): boolean {
        return lote.estado !== 'BORRADOR' && (lote.ofertas?.length ?? 0) > 0;
    }

    cargarLotes(): void {
        this.cargando = true;
        this.error = null;

        this.adminLotesService
            .listarLotes()
            .pipe(
                finalize(() => {
                    this.cargando = false;
                    this.cd.detectChanges();
                })
            )
            .subscribe({
                next: (data) => {
                    this.lotes = data;
                },
                error: (err: Error) => {
                    this.error = err.message || 'No fue posible cargar el inventario de lotes.';
                },
            });
    }

    get lotesFiltrados(): LoteAdmin[] {
        return this.lotes.filter((lote) => {
            const coincideTexto = lote.descripcion
                .toLowerCase()
                .includes(this.busqueda.trim().toLowerCase());
            const coincideEstado =
                this.filtroEstado === 'TODOS' || lote.estado === this.filtroEstado;
            return coincideTexto && coincideEstado;
        });
    }

    obtenerOfertaMayor(lote: LoteAdmin): number | null {
        if (!lote.ofertas || lote.ofertas.length === 0) return null;
        const validas = lote.ofertas.filter(
            (o) => o.estado !== 'ANULADA' && o.estado !== 'RECHAZADA'
        );
        if (validas.length === 0) return null;
        return Math.max(...validas.map((o) => o.cantidad));
    }

    contarOfertasActivas(lote: LoteAdmin): number {
        if (!lote.ofertas) return 0;
        return lote.ofertas.filter(
            (o) => o.estado !== 'ANULADA' && o.estado !== 'RECHAZADA'
        ).length;
    }

    puedeCerrar(lote: LoteAdmin): boolean {
        return lote.estado === 'ABIERTO' || lote.estado === 'PUBLICADO';
    }

    puedeEditarORetirar(lote: LoteAdmin): boolean {
        return lote.estado !== 'CERRADO' && lote.estado !== 'RETIRADO';
    }

    abrirModalCierre(lote: LoteAdmin): void {
        this.avisoOperacion = null;
        this.loteParaCerrar = lote;
    }

    alCompletarCierre(resultado: ResultadoCierreLote): void {
        this.loteParaCerrar = null;
        this.avisoOperacion = resultado.adjudicado
            ? `Lote cerrado y adjudicado al postor #${resultado.ganadorId?.slice(0, 6)} por $${resultado.montoFinal?.toLocaleString('es-MX')} MXN.`
            : `Lote cerrado como NO VENDIDO (${resultado.motivo || 'no alcanzó el precio de reserva'}).`;
        this.cargarLotes();
    }
}