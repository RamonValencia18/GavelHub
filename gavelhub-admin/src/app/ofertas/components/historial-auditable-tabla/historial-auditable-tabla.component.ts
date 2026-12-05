import { Component, Input, Output, EventEmitter, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconoComponent } from '../../../shared/icono/icono.component';
import { FormsModule } from '@angular/forms';
import { AdminOfertasService } from '../../services/admin-ofertas.services';
import { OfertaAuditable } from '../../models/oferta-auditable.model';

@Component({
  selector: 'app-historial-auditable-tabla',
  standalone: true,
  imports: [CommonModule, FormsModule, IconoComponent],
  templateUrl: './historial-auditable-tabla.component.html',
  styleUrls: ['./historial-auditable-tabla.component.css']
})
export class HistorialAuditableTablaComponent implements OnInit {
  @Input({ required: true }) loteId!: string;
  @Output() alCerrar = new EventEmitter<void>();

  ofertas: OfertaAuditable[] = [];
  cargando = true;
  error: string | null = null;

  ofertaSeleccionada: OfertaAuditable | null = null;
  motivoAnulacion = '';
  procesando = false;
  errorModal: string | null = null;

  constructor(private adminOfertasService: AdminOfertasService, private cd: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.cargarHistorial();
  }

  cargarHistorial(): void {
    this.cargando = true;
    this.adminOfertasService.obtenerHistorialAuditable(this.loteId).subscribe({
      next: (data) => {
        this.ofertas = data;
        this.cargando = false;
        this.cd.detectChanges();
      },
      error: () => {
        this.error = 'Error al consultar el expediente auditable.';
        this.cargando = false;
        this.cd.detectChanges();
      }
    });
  }

  prepararAnulacion(oferta: OfertaAuditable): void {
    this.ofertaSeleccionada = oferta;
    this.motivoAnulacion = '';
    this.errorModal = null;
  }

  confirmarAnulacion(): void {
    if (!this.ofertaSeleccionada) return;
    if (this.motivoAnulacion.trim().length < 10) {
      this.errorModal = 'Debe justificar el motivo de la anulación (mínimo 10 caracteres).';
      return;
    }

    this.procesando = true;
    this.adminOfertasService.anularOferta(this.ofertaSeleccionada.loteId, this.ofertaSeleccionada.id, this.motivoAnulacion.trim()).subscribe({
      next: () => {
        this.procesando = false;
        this.ofertaSeleccionada = null;
        this.cargarHistorial(); // Recarga y refleja la anulación y el nuevo recálculo
      },
      error: (err) => {
        this.procesando = false;
        this.errorModal = err.error?.message || 'Error al procesar la anulación.';
      }
    });
  }
}