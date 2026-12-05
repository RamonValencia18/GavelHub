import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { IconoComponent } from '../../../shared/icono/icono.component';
import { AdminVentasService } from '../../services/admin-ventas.service';
import { EstadoPago, VentaAdmin } from '../../models/venta-admin.model';

@Component({
    selector: 'app-ventas-admin-lista',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterModule, IconoComponent],
    templateUrl: './ventas-admin-lista.component.html',
    styleUrls: ['./ventas-admin-lista.component.css'],
})
export class VentasAdminListaComponent implements OnInit {
    ventas: VentaAdmin[] = [];
    cargando = true;
    error: string | null = null;

    busqueda = '';
    filtroPago: 'TODOS' | EstadoPago = 'TODOS';

    procesandoId: string | null = null;
    avisoOperacion: string | null = null;
    errorOperacion: string | null = null;

    constructor(
        private adminVentasService: AdminVentasService,
        private cd: ChangeDetectorRef
    ) { }

    ngOnInit(): void {
        this.cargarVentas();
    }

    cargarVentas(): void {
        this.cargando = true;
        this.error = null;

        this.adminVentasService
            .listarVentas()
            .pipe(
                finalize(() => {
                    this.cargando = false;
                    this.cd.detectChanges();
                })
            )
            .subscribe({
                next: (data) => {
                    this.ventas = data;
                },
                error: (err: Error) => {
                    this.error = err.message || 'No fue posible cargar las ventas.';
                },
            });
    }

    get ventasFiltradas(): VentaAdmin[] {
        const texto = this.busqueda.trim().toLowerCase();
        return this.ventas.filter((v) => {
            const coincideTexto = v.lote.descripcion.toLowerCase().includes(texto);
            const coincidePago = this.filtroPago === 'TODOS' || v.estadoPago === this.filtroPago;
            return coincideTexto && coincidePago;
        });
    }

    contar(estado: EstadoPago): number {
        return this.ventas.filter((v) => v.estadoPago === estado).length;
    }

    cambiarPago(venta: VentaAdmin, nuevoEstado: EstadoPago): void {
        const accion = nuevoEstado === 'PAGADO' ? 'registrar el pago de' : 'cancelar';
        if (!confirm(`¿Confirma ${accion} la venta del lote #${venta.loteId.slice(0, 6)}?`)) {
            return;
        }

        this.avisoOperacion = null;
        this.errorOperacion = null;
        this.procesandoId = venta.id;

        this.adminVentasService
            .actualizarPago(venta.id, nuevoEstado)
            .pipe(
                finalize(() => {
                    this.procesandoId = null;
                    this.cd.detectChanges();
                })
            )
            .subscribe({
                next: () => {
                    venta.estadoPago = nuevoEstado;
                    this.avisoOperacion =
                        nuevoEstado === 'PAGADO'
                            ? `Pago registrado para el lote #${venta.loteId.slice(0, 6)}.`
                            : `Venta del lote #${venta.loteId.slice(0, 6)} cancelada.`;
                },
                error: (err: Error) => {
                    this.errorOperacion = err.message;
                },
            });
    }
}