import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconoComponent } from '../../../shared/icono/icono.component';
import { AdminOfertasService } from '../../services/admin-ofertas.services';
import { LoteMonitor } from '../../models/oferta-auditable.model';
import { HistorialAuditableTablaComponent } from '../historial-auditable-tabla/historial-auditable-tabla.component';
import { finalize } from 'rxjs/operators';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-monitor-martillero-grid',
  standalone: true,
  imports: [CommonModule, HistorialAuditableTablaComponent, RouterLink, IconoComponent],
  templateUrl: './monitor-martillo-grid.component.html',
  styleUrls: ['./monitor-martillo-grid.component.css']
})
export class MonitorMartilleroGridComponent implements OnInit {
  lotes: LoteMonitor[] = [];
  cargando = true;
  loteSeleccionadoId: string | null = null;

  constructor(private adminOfertasService: AdminOfertasService, private cd: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.cargarMonitor();
  }

  cargarMonitor(): void {
    this.cargando = true;
    this.adminOfertasService.obtenerLotesEnVivo()
      .pipe(
        finalize(() => {
          this.cargando = false; 
          this.cd.detectChanges();
        })
      )
      .subscribe({
        next: (data) => {
          this.lotes = data;
          this.cd.detectChanges();
        }
      });
  }

  abrirHistorial(loteId: string): void {
    this.loteSeleccionadoId = loteId;
  }

  cerrarHistorial(): void {
    this.loteSeleccionadoId = null;
    this.cargarMonitor();
  }
}