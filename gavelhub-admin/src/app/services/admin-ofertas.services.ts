import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { LoteMonitor, OfertaAuditable } from '../models/oferta-auditable.model';
import { environment } from '../../enviroments/enviroment';

@Injectable({
  providedIn: 'root'
})
export class AdminOfertasService {
  private readonly apiUrl = `${environment.apiUrl || 'http://localhost:3000'}`;

  constructor(private http: HttpClient) { }

  obtenerLotesEnVivo(): Observable<LoteMonitor[]> {
    return this.http.get<any>(`${this.apiUrl}/lotes/en-vivo`).pipe(
      map(res => Array.isArray(res) ? res : (res?.datos || []))
    );
  }


  /**
   * Caso de Uso 2: Revisar el historial de ofertas
   */
  obtenerHistorialAuditable(loteId: string): Observable<OfertaAuditable[]> {
    return this.http.get<any>(`${this.apiUrl}/lotes/${loteId}/historial-ofertas`).pipe(
      map(res => Array.isArray(res) ? res : (res?.datos || []))
    );
  }

  /**
   * Caso de Uso 3: Anular una oferta
   */
  anularOferta(ofertaId: string, motivo: string): Observable<{ oferta: OfertaAuditable; nuevaOfertaMayor: number | null }> {
    return this.http.post<any>(`${this.apiUrl}/ofertas/${ofertaId}/anular`, { motivo }).pipe(
      map(res => res?.datos || res)
    );
  }
}