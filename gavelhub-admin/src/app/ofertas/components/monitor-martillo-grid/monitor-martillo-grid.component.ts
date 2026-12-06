import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { IconoComponent } from '../../../shared/icono/icono.component';
import { AdminOfertasService } from '../../services/admin-ofertas.services';
import { LoteMonitor } from '../../models/oferta-auditable.model';
import { HistorialAuditableTablaComponent } from '../historial-auditable-tabla/historial-auditable-tabla.component';

const SEGUNDOS_ENTRE_RECARGAS = 30;

@Component({
  selector: 'app-monitor-martillero-grid',
  standalone: true,
  imports: [CommonModule, HistorialAuditableTablaComponent, RouterLink, IconoComponent],
  templateUrl: './monitor-martillo-grid.component.html',
  styleUrls: ['../../../shared/estilos/panel.css', './monitor-martillo-grid.component.css']
})
export class MonitorMartilleroGridComponent implements OnInit, OnDestroy {
  lotes: LoteMonitor[] = [];
  cargando = true;
  error: string | null = null;
  loteSeleccionadoId: string | null = null;
  ahora = Date.now();
  ultimaSincronizacion: Date | null = null;

  private reloj?: ReturnType<typeof setInterval>;
  private segundosParaRecargar = SEGUNDOS_ENTRE_RECARGAS;

  constructor(private adminOfertasService: AdminOfertasService, private cd: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.cargarMonitor();
    // Cada segundo actualiza la cuenta regresiva y cada 30 vuelve a pedir los lotes
    this.reloj = setInterval(() => this.tic(), 1000);
  }

  ngOnDestroy(): void {
    clearInterval(this.reloj);
  }

  cargarMonitor(): void {
    this.cargando = true;
    this.segundosParaRecargar = SEGUNDOS_ENTRE_RECARGAS;
    this.adminOfertasService.obtenerLotesEnVivo()
      .pipe(finalize(() => {
        this.cargando = false;
        this.cd.detectChanges();
      }))
      .subscribe({
        next: (data) => {
          this.lotes = [...data].sort((a, b) => this.msRestantes(a) - this.msRestantes(b));
          this.error = null;
          this.ultimaSincronizacion = new Date();
        },
        error: (err: Error) => {
          this.error = err.message;
        },
      });
  }

  private tic(): void {
    this.ahora = Date.now();
    this.segundosParaRecargar--;
    if (this.segundosParaRecargar <= 0 && !this.cargando && !this.loteSeleccionadoId) {
      this.cargarMonitor();
    }
    this.cd.detectChanges();
  }

  msRestantes(lote: LoteMonitor): number {
    if (!lote.fechaHoraCierre) return Number.POSITIVE_INFINITY;
    return new Date(lote.fechaHoraCierre).getTime() - this.ahora;
  }

  tiempoRestante(lote: LoteMonitor): string {
    const ms = this.msRestantes(lote);
    if (ms === Number.POSITIVE_INFINITY) return 'Sin hora de cierre';
    if (ms <= 0) return 'Cierre vencido';

    const totalSegundos = Math.floor(ms / 1000);
    const dias = Math.floor(totalSegundos / 86400);
    const horas = Math.floor((totalSegundos % 86400) / 3600);
    const minutos = Math.floor((totalSegundos % 3600) / 60);
    const segundos = totalSegundos % 60;
    const dosDigitos = (n: number) => n.toString().padStart(2, '0');

    if (dias > 0) return `${dias} d ${horas} h ${dosDigitos(minutos)} min`;
    return `${dosDigitos(horas)}:${dosDigitos(minutos)}:${dosDigitos(segundos)}`;
  }

  urgencia(lote: LoteMonitor): 'vencido' | 'critico' | 'pronto' | 'normal' {
    const ms = this.msRestantes(lote);
    if (ms <= 0) return 'vencido';
    if (ms <= 5 * 60 * 1000) return 'critico';
    if (ms <= 60 * 60 * 1000) return 'pronto';
    return 'normal';
  }

  get vencidos(): number {
    return this.lotes.filter((l) => this.msRestantes(l) <= 0).length;
  }

  abrirHistorial(loteId: string): void {
    this.loteSeleccionadoId = loteId;
  }

  cerrarHistorial(): void {
    this.loteSeleccionadoId = null;
    this.cargarMonitor();
  }
}
