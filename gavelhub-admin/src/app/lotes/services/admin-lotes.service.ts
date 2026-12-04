import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../enviroments/enviroment';
import {
    EditarLotePayload,
    LoteAdmin,
    ResultadoCierreLote,
    RetirarLotePayload,
} from '../models/lote-admin.model';

@Injectable({
    providedIn: 'root',
})
export class AdminLotesService {
    private readonly apiUrl = `${environment.apiUrl || 'http://localhost:3000'}/lotes`;

    constructor(private http: HttpClient) { }

    /**
     * Obtiene el listado completo de lotes para gestión administrativa.
     */
    listarLotes(): Observable<LoteAdmin[]> {
        return this.http.get<any>(this.apiUrl).pipe(
            map((res) => {
                if (Array.isArray(res)) return res;
                if (Array.isArray(res?.datos)) return res.datos;
                if (Array.isArray(res?.datos?.datos)) return res.datos.datos;
                return [];
            }),
            catchError((err) => this.manejarError(err))
        );
    }

    /**
     * Obtiene el detalle completo de un lote (incluye ofertas, mediaList y venta).
     */
    obtenerLotePorId(id: string): Observable<LoteAdmin> {
        return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
            map((res) => (res?.datos ? res.datos : res)),
            catchError((err) => this.manejarError(err))
        );
    }

    /**
     * Caso de Uso: Editar descripción y fotografías de un lote sin ofertas.
     */
    editarLote(id: string, payload: EditarLotePayload): Observable<LoteAdmin> {
        return this.http.patch<any>(`${this.apiUrl}/${id}`, payload).pipe(
            map((res) => (res?.datos ? res.datos : res)),
            catchError((err) => this.manejarError(err))
        );
    }

    /**
     * Caso de Uso: Retirar un lote dejando constancia obligatoria del motivo.
     */
    retirarLote(id: string, payload: RetirarLotePayload): Observable<LoteAdmin> {
        return this.http.patch<any>(`${this.apiUrl}/${id}/retirar`, payload).pipe(
            map((res) => (res?.datos ? res.datos : res)),
            catchError((err) => this.manejarError(err))
        );
    }

    /**
     * Caso de Uso: Cerrar el lote y declarar el resultado (adjudicado o no vendido).
     */
    cerrarYDeclararResultado(id: string): Observable<ResultadoCierreLote> {
        return this.http.post<any>(`${this.apiUrl}/${id}/cerrar`, {}).pipe(
            map((res) => (res?.datos ? res.datos : res)),
            catchError((err) => this.manejarError(err))
        );
    }

    /**
     * Traduce los códigos HTTP y errores de dominio de NestJS a mensajes claros de negocio.
     */
    private manejarError(error: HttpErrorResponse): Observable<never> {
        if (error.status === 0) {
            return throwError(
                () => new Error('No hay conexión con el servidor central de GavelHub.')
            );
        }

        if (error.status === 404) {
            return throwError(
                () => new Error('El lote especificado no existe o ya fue eliminado.')
            );
        }

        const mensajeServidor = error.error?.message;
        if (mensajeServidor) {
            const texto = Array.isArray(mensajeServidor)
                ? mensajeServidor.join(' • ')
                : mensajeServidor;
            return throwError(() => new Error(texto));
        }

        return throwError(
            () => new Error('La operación fue rechazada por una regla de negocio del servidor.')
        );
    }
}