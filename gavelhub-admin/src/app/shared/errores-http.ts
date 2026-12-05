import { HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';

export function desenvolver<T>(respuesta: any): T {
    return (respuesta && typeof respuesta === 'object' && 'datos' in respuesta ? respuesta.datos : respuesta) as T;
}

export function traducirError(error: HttpErrorResponse): Observable<never> {
    if (error.status === 0) {
        return throwError(() => new Error('No hay conexión con el servidor de GavelHub.'));
    }
    const mensaje = error.error?.message;
    if (mensaje) {
        return throwError(() => new Error(Array.isArray(mensaje) ? mensaje.join(' ') : mensaje));
    }
    if (error.status === 403) {
        return throwError(() => new Error('Tu cuenta no tiene permiso para hacer esta operación.'));
    }
    if (error.status === 404) {
        return throwError(() => new Error('El registro que buscas no existe.'));
    }
    return throwError(() => new Error('El servidor rechazó la operación. Intenta de nuevo.'));
}
