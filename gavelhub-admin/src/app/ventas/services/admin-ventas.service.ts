import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, forkJoin, of, throwError } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { environment } from '../../../enviroments/enviroment';
import { AdminLotesService } from '../../lotes/services/admin-lotes.service';
import { LoteAdmin } from '../../lotes/models/lote-admin.model';
import { EstadoPago, VentaAdmin } from '../models/venta-admin.model';

@Injectable({
    providedIn: 'root',
})
export class AdminVentasService {
    private readonly apiUrl = `${environment.apiUrl || 'http://localhost:3000'}/ventas`;

    constructor(
        private http: HttpClient,
        private lotesService: AdminLotesService
    ) { }

    /**
     * Lista las ventas generadas: toma los lotes cerrados y consulta la venta de cada uno.
     * Los lotes cerrados como "no vendido" no tienen venta y se descartan.
     */
    listarVentas(): Observable<VentaAdmin[]> {
        return this.lotesService.listarLotes().pipe(
            switchMap((lotes) => {
                const cerrados = lotes.filter((l) => l.estado === 'CERRADO');
                if (cerrados.length === 0) return of([] as (VentaAdmin | null)[]);
                return forkJoin(
                    cerrados.map((lote) =>
                        this.obtenerPorLote(lote).pipe(catchError(() => of(null)))
                    )
                );
            }),
            map((ventas) => ventas.filter((v): v is VentaAdmin => v !== null))
        );
    }

    /**
     * Caso de Uso: Registrar el pago (o la cancelación) de una venta.
     */
    actualizarPago(id: string, estadoPago: EstadoPago): Observable<void> {
        return this.http.patch<any>(`${this.apiUrl}/${id}/pago`, { estadoPago }).pipe(
            map(() => void 0),
            catchError((err) => this.manejarError(err))
        );
    }

    private obtenerPorLote(lote: LoteAdmin): Observable<VentaAdmin> {
        return this.http.get<any>(`${this.apiUrl}/lote/${lote.id}`).pipe(
            map((res) => {
                const venta = res?.datos ? res.datos : res;
                return { ...venta, lote, montoFinal: this.montoGanador(lote) } as VentaAdmin;
            })
        );
    }

    private montoGanador(lote: LoteAdmin): number | null {
        const aceptadas = (lote.ofertas ?? []).filter((o) => o.estado === 'ACEPTADA');
        return aceptadas.length ? Math.max(...aceptadas.map((o) => o.cantidad)) : null;
    }

    private manejarError(error: HttpErrorResponse): Observable<never> {
        if (error.status === 0) {
            return throwError(
                () => new Error('No hay conexión con el servidor central de GavelHub.')
            );
        }
        if (error.status === 404) {
            return throwError(() => new Error('La venta especificada no existe.'));
        }
        const mensajeServidor = error.error?.message;
        const texto = Array.isArray(mensajeServidor) ? mensajeServidor.join(' • ') : mensajeServidor;
        return throwError(
            () => new Error(texto || 'La operación fue rechazada por el servidor.')
        );
    }
}