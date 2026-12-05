import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { IconoComponent } from '../shared/icono/icono.component';
import { AdminResumenService } from './admin-resumen.service';
import { ResumenResultados } from './resumen.model';

@Component({
    selector: 'app-resumen',
    standalone: true,
    imports: [CommonModule, RouterLink, IconoComponent],
    templateUrl: './resumen.component.html',
    styleUrls: ['../shared/estilos/panel.css', './resumen.component.css'],
})
export class ResumenComponent implements OnInit {
    resumen: ResumenResultados | null = null;
    cargando = true;
    error: string | null = null;

    readonly estados = [
        { clave: 'BORRADOR', nombre: 'Borrador', color: '#9ca3af' },
        { clave: 'PUBLICADO', nombre: 'Publicado', color: '#0369a1' },
        { clave: 'ABIERTO', nombre: 'Abierto', color: '#15803d' },
        { clave: 'CERRADO', nombre: 'Cerrado', color: '#b48a3e' },
        { clave: 'RETIRADO', nombre: 'Retirado', color: '#b91c1c' },
    ] as const;

    constructor(private resumenService: AdminResumenService, private cd: ChangeDetectorRef) { }

    ngOnInit(): void {
        this.cargar();
    }

    cargar(): void {
        this.cargando = true;
        this.error = null;
        this.resumenService.obtener().pipe(
            finalize(() => {
                this.cargando = false;
                this.cd.detectChanges();
            })
        ).subscribe({
            next: (datos) => (this.resumen = datos),
            error: (err: Error) => (this.error = err.message),
        });
    }

    get totalLotes(): number {
        if (!this.resumen) return 0;
        return Object.values(this.resumen.lotesPorEstado).reduce((a, b) => a + b, 0);
    }

    get totalCerrados(): number {
        return this.resumen ? this.resumen.lotesVendidos + this.resumen.lotesNoVendidos : 0;
    }

    porcentaje(valor: number, total: number): number {
        return total > 0 ? Math.round((valor / total) * 100) : 0;
    }
}
