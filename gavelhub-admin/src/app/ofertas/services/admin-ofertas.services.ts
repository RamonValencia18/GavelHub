import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { traducirError } from '../../shared/errores-http';
import { LoteMonitor, OfertaAuditable } from '../models/oferta-auditable.model';
import { environment } from '../../../enviroments/enviroment';

@Injectable({
  providedIn: 'root'
})
export class AdminOfertasService {
  private readonly apiUrl = `${environment.apiUrl}`;

  constructor(private http: HttpClient) { }

  obtenerLotesEnVivo(): Observable<LoteMonitor[]> {
    return this.http.get<any>(`${this.apiUrl}/lotes/en-vivo`).pipe(
      map(res => Array.isArray(res) ? res : (res?.datos || [])),
      catchError(traducirError)
    );
  }
  obtenerHistorialAuditable(loteId: string): Observable<OfertaAuditable[]> {
    return this.http.get<any>(`${this.apiUrl}/lotes/${loteId}/ofertas/auditoria`).pipe(
      map(res => Array.isArray(res) ? res : (res?.datos || []))
    );
  }
  anularOferta(loteId: string, ofertaId: string, motivo: string): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/lotes/${loteId}/ofertas/${ofertaId}/anular`, { motivo });
  }
}