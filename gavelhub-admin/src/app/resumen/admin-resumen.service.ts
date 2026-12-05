import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../enviroments/enviroment';
import { desenvolver, traducirError } from '../shared/errores-http';
import { ResumenResultados } from './resumen.model';

@Injectable({ providedIn: 'root' })
export class AdminResumenService {
    private readonly apiUrl = `${environment.apiUrl || 'http://localhost:3000'}/lotes/admin/resumen`;

    constructor(private http: HttpClient) { }

    obtener(): Observable<ResumenResultados> {
        return this.http.get<unknown>(this.apiUrl).pipe(
            map((res) => desenvolver<ResumenResultados>(res)),
            catchError(traducirError)
        );
    }
}
