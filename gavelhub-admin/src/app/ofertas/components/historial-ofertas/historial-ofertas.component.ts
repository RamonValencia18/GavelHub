import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, HostListener, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AdminLotesService } from '../../../lotes/services/admin-lotes.service';
import { LoteAdmin } from '../../../lotes/models/lote-admin.model';
import { AdminOfertasService } from '../../services/admin-ofertas.services';
import { OfertaAuditable } from '../../models/oferta-auditable.model';
import { IconoComponent } from '../../../shared/icono/icono.component';

type FiltroOferta = 'TODAS' | 'VIGENTES' | 'RECHAZADA' | 'ANULADA';

@Component({
    selector: 'app-historial-ofertas',
    standalone: true,
    imports: [CommonModule, FormsModule, IconoComponent],
    templateUrl: './historial-ofertas.component.html',
    styleUrls: ['../../../shared/estilos/panel.css', './historial-ofertas.component.css'],
})
export class HistorialOfertasComponent implements OnInit {
    lotes: LoteAdmin[] = [];
    cargandoLotes = true;
    errorLotes: string | null = null;
    busqueda = '';

    lote: LoteAdmin | null = null;
    ofertas: OfertaAuditable[] = [];
    cargandoOfertas = false;
    errorOfertas: string | null = null;
    filtro: FiltroOferta = 'TODAS';

    ofertaAAnular: OfertaAuditable | null = null;
    motivo = '';
    errorMotivo: string | null = null;
    anulando = false;
    errorAnular: string | null = null;
    mensajeExito: string | null = null;

    readonly filtros: { valor: FiltroOferta; nombre: string }[] = [
        { valor: 'TODAS', nombre: 'Todas' },
        { valor: 'VIGENTES', nombre: 'Válidas' },
        { valor: 'RECHAZADA', nombre: 'Rechazadas' },
        { valor: 'ANULADA', nombre: 'Anuladas' },
    ];

    constructor(
        private lotesService: AdminLotesService,
        private ofertasService: AdminOfertasService,
        private route: ActivatedRoute,
        private router: Router,
        private cd: ChangeDetectorRef
    ) { }

    ngOnInit(): void {
        this.cargarLotes();
    }

    cargarLotes(): void {
        this.cargandoLotes = true;
        this.errorLotes = null;
        this.lotesService.listarLotes().pipe(
            finalize(() => {
                this.cargandoLotes = false;
                this.cd.detectChanges();
            })
        ).subscribe({
            next: (lotes) => {
                const orden = { ABIERTO: 0, PUBLICADO: 1, CERRADO: 2, RETIRADO: 3, BORRADOR: 4 } as Record<string, number>;
                this.lotes = lotes
                    .filter((l) => l.estado !== 'BORRADOR')
                    .sort((a, b) => (orden[a.estado] ?? 9) - (orden[b.estado] ?? 9));
                const id = this.route.snapshot.queryParamMap.get('lote');
                const inicial = this.lotes.find((l) => l.id === id);
                if (inicial) this.seleccionar(inicial);
            },
            error: (err: Error) => (this.errorLotes = err.message),
        });
    }

    get lotesFiltrados(): LoteAdmin[] {
        const texto = this.busqueda.trim().toLowerCase();
        return texto ? this.lotes.filter((l) => l.descripcion.toLowerCase().includes(texto)) : this.lotes;
    }

    seleccionar(lote: LoteAdmin): void {
        this.lote = lote;
        this.filtro = 'TODAS';
        this.mensajeExito = null;
        this.router.navigate([], { queryParams: { lote: lote.id }, replaceUrl: true });
        this.cargarOfertas();
    }

    cargarOfertas(): void {
        if (!this.lote) return;
        this.cargandoOfertas = true;
        this.errorOfertas = null;
        this.ofertasService.obtenerHistorialAuditable(this.lote.id).pipe(
            finalize(() => {
                this.cargandoOfertas = false;
                this.cd.detectChanges();
            })
        ).subscribe({
            next: (ofertas) => (this.ofertas = ofertas),
            error: () => (this.errorOfertas = 'No se pudo consultar el historial de este lote.'),
        });
    }

    cuenta(filtro: FiltroOferta): number {
        return this.ofertas.filter((o) => this.coincide(o, filtro)).length;
    }

    get ofertasFiltradas(): OfertaAuditable[] {
        return this.ofertas.filter((o) => this.coincide(o, this.filtro));
    }

    get ofertaVigente(): OfertaAuditable | undefined {
        return this.ofertas.find((o) => o.estado === 'ACEPTADA');
    }

    get totalPostores(): number {
        return new Set(this.ofertas.filter((o) => o.estado !== 'RECHAZADA').map((o) => o.usuarioId)).size;
    }

    get loteEditable(): boolean {
        return !!this.lote && this.lote.estado !== 'CERRADO' && this.lote.estado !== 'RETIRADO';
    }

    puedeAnular(oferta: OfertaAuditable): boolean {
        return this.loteEditable && (oferta.estado === 'ACEPTADA' || oferta.estado === 'SUPERADA');
    }

    claseEstado(estado: string): string {
        return { ACEPTADA: 'etiqueta--verde', SUPERADA: 'etiqueta--gris', RECHAZADA: 'etiqueta--ambar', ANULADA: 'etiqueta--rojo' }[estado] ?? 'etiqueta--gris';
    }

    nombreEstado(estado: string): string {
        return { ACEPTADA: 'Vigente', SUPERADA: 'Superada', RECHAZADA: 'Rechazada', ANULADA: 'Anulada' }[estado] ?? estado;
    }

    claseLote(estado: string): string {
        return { PUBLICADO: 'etiqueta--azul', ABIERTO: 'etiqueta--verde', CERRADO: 'etiqueta--ambar', RETIRADO: 'etiqueta--rojo' }[estado] ?? 'etiqueta--gris';
    }

    pedirAnulacion(oferta: OfertaAuditable): void {
        this.ofertaAAnular = oferta;
        this.motivo = '';
        this.errorMotivo = null;
        this.errorAnular = null;
        setTimeout(() => document.getElementById('motivo-anulacion')?.focus());
    }

    cancelarAnulacion(): void {
        if (!this.anulando) this.ofertaAAnular = null;
    }

    @HostListener('document:keydown.escape')
    alPresionarEscape(): void {
        this.cancelarAnulacion();
    }

    confirmarAnulacion(): void {
        if (!this.ofertaAAnular || !this.lote) return;
        if (this.motivo.trim().length < 10) {
            this.errorMotivo = 'Escribe un motivo de al menos 10 caracteres.';
            return;
        }
        this.anulando = true;
        this.errorAnular = null;
        this.ofertasService.anularOferta(this.lote.id, this.ofertaAAnular.id, this.motivo.trim()).pipe(
            finalize(() => {
                this.anulando = false;
                this.cd.detectChanges();
            })
        ).subscribe({
            next: () => {
                this.ofertaAAnular = null;
                this.mensajeExito = 'La oferta quedó anulada y se recalculó la oferta vigente del lote.';
                this.cargarOfertas();
            },
            error: (err) => (this.errorAnular = err?.error?.message || 'El servidor rechazó la anulación.'),
        });
    }

    private coincide(oferta: OfertaAuditable, filtro: FiltroOferta): boolean {
        if (filtro === 'TODAS') return true;
        if (filtro === 'VIGENTES') return oferta.estado === 'ACEPTADA' || oferta.estado === 'SUPERADA';
        return oferta.estado === filtro;
    }
}
