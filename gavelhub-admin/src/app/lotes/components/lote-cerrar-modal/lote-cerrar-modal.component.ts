import { ChangeDetectorRef, Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconoComponent } from '../../../shared/icono/icono.component';
import { finalize } from 'rxjs/operators';
import { AdminLotesService } from '../../services/admin-lotes.service';
import { LoteAdmin, OfertaResumen, ResultadoCierreLote } from '../../models/lote-admin.model';

@Component({
    selector: 'app-lote-cerrar-modal',
    standalone: true,
    imports: [CommonModule, IconoComponent],
    templateUrl: './lote-cerrar-modal.component.html',
    styleUrls: ['./lote-cerrar-modal.component.css'],
})
export class LoteCerrarModalComponent {
    @Input({ required: true }) lote!: LoteAdmin;
    @Output() cerrar = new EventEmitter<void>();
    @Output() resultadoConfirmado = new EventEmitter<ResultadoCierreLote>();

    procesando = false;
    errorCierre: string | null = null;
    resultado: ResultadoCierreLote | null = null;

    constructor(
        private adminLotesService: AdminLotesService,
        private cd: ChangeDetectorRef
    ) { }

    get ofertaMayor(): OfertaResumen | null {
        if (!this.lote.ofertas || this.lote.ofertas.length === 0) return null;
        const validas = this.lote.ofertas.filter(
            (o) => o.estado !== 'ANULADA' && o.estado !== 'RECHAZADA'
        );
        if (validas.length === 0) return null;
        return validas.reduce((max, curr) => (curr.cantidad > max.cantidad ? curr : max));
    }

    get alcanzaReserva(): boolean {
        const mayor = this.ofertaMayor;
        if (!mayor) return false;
        return mayor.cantidad >= (this.lote.precioReserva || 0);
    }

    ejecutarCierre(): void {
        this.procesando = true;
        this.errorCierre = null;

        this.adminLotesService
            .cerrarYDeclararResultado(this.lote.id)
            .pipe(
                finalize(() => {
                    this.procesando = false;
                    this.cd.detectChanges();
                })
            )
            .subscribe({
                next: (res) => {
                    this.resultado = res;
                },
                error: (err: Error) => {
                    this.errorCierre = err.message;
                },
            });
    }

    finalizarYActualizar(): void {
        if (this.resultado) {
            this.resultadoConfirmado.emit(this.resultado);
        } else {
            this.cerrar.emit();
        }
    }
}