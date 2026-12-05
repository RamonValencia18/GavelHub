import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../enviroments/enviroment';
import { desenvolver, traducirError } from '../shared/errores-http';
import { VentaAdmin } from './venta-admin.model';

@Injectable({ providedIn: 'root' })
export class AdminVentasService {
    private readonly apiUrl = `${environment.apiUrl || 'http://localhost:3000'}/ventas`;

    constructor(private http: HttpClient) { }

    listar(): Observable<VentaAdmin[]> {
        return this.http.get<unknown>(this.apiUrl).pipe(
            map((res) => desenvolver<VentaAdmin[]>(res) ?? []),
            catchError(traducirError)
        );
    }

    registrarPago(id: string): Observable<VentaAdmin> {
        return this.cambiarEstado(id, 'PAGADO');
    }

    marcarIncumplida(id: string): Observable<VentaAdmin> {
        return this.cambiarEstado(id, 'INCUMPLIDO');
    }

    registrarEntrega(id: string): Observable<VentaAdmin> {
        return this.http.patch<unknown>(`${this.apiUrl}/${id}/entrega`, {}).pipe(
            map((res) => desenvolver<VentaAdmin>(res)),
            catchError(traducirError)
        );
    }

    ofrecerASiguiente(id: string): Observable<VentaAdmin> {
        return this.http.post<unknown>(`${this.apiUrl}/${id}/reasignar`, {}).pipe(
            map((res) => desenvolver<VentaAdmin>(res)),
            catchError(traducirError)
        );
    }

    private cambiarEstado(id: string, estadoPago: 'PAGADO' | 'INCUMPLIDO'): Observable<VentaAdmin> {
        return this.http.patch<unknown>(`${this.apiUrl}/${id}/pago`, { estadoPago }).pipe(
            map((res) => desenvolver<VentaAdmin>(res)),
            catchError(traducirError)
        );
    }
}
