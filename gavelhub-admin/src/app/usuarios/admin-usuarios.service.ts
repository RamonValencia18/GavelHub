import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../enviroments/enviroment';
import { desenvolver, traducirError } from '../shared/errores-http';
import { UsuarioAdmin } from './usuario-admin.model';

@Injectable({ providedIn: 'root' })
export class AdminUsuariosService {
    private readonly apiUrl = `${environment.apiUrl || 'http://localhost:3000'}/usuarios`;

    constructor(private http: HttpClient) { }

    listar(): Observable<UsuarioAdmin[]> {
        return this.http.get<unknown>(this.apiUrl).pipe(
            map((res) => desenvolver<UsuarioAdmin[]>(res) ?? []),
            catchError(traducirError)
        );
    }

    cambiarBloqueo(id: string, bloqueado: boolean, motivo?: string): Observable<UsuarioAdmin> {
        return this.http.patch<unknown>(`${this.apiUrl}/${id}/bloqueo`, bloqueado ? { bloqueado, motivo } : { bloqueado }).pipe(
            map((res) => desenvolver<UsuarioAdmin>(res)),
            catchError(traducirError)
        );
    }
}
