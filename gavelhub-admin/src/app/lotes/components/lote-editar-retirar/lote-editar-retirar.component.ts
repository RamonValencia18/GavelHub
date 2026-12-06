import { ChangeDetectorRef, Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconoComponent } from '../../../shared/icono/icono.component';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AdminLotesService } from '../../services/admin-lotes.service';
import { LoteAdmin, OfertaResumen } from '../../models/lote-admin.model';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface FotoFormItem {
    url: string;
    descripcion: string;
}

@Component({
    selector: 'app-lote-editar-retirar',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterModule, IconoComponent],
    templateUrl: './lote-editar-retirar.component.html',
    styleUrls: ['./lote-editar-retirar.component.css'],
})
export class LoteEditarRetirarComponent implements OnInit {
    loteId = '';
    lote: LoteAdmin | null = null;
    cargando = true;
    noEncontrado = false;
    errorCarga: string | null = null;

    descripcion = '';
    fotos: FotoFormItem[] = [];
    private snapshotInicial = '';

    erroresEdicion: { descripcion?: string; fotos?: string } = {};
    guardandoEdicion = false;
    mensajeExito: string | null = null;
    errorOperacion: string | null = null;

    motivoRetiro = '';
    errorMotivo: string | null = null;
    mostrarConfirmacionRetiro = false;
    retirando = false;

    fotoActiva = 0;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private adminLotesService: AdminLotesService,
        private cd: ChangeDetectorRef
    ) { }

    ngOnInit(): void {
        this.loteId = this.route.snapshot.paramMap.get('id') ?? '';
        // Si el id no es un UUID ni se consulta, la API respondería 400
        if (!UUID.test(this.loteId)) {
            this.cargando = false;
            this.noEncontrado = true;
            return;
        }
        this.cargarLote();
    }

    cargarLote(): void {
        this.cargando = true;
        this.noEncontrado = false;
        this.errorCarga = null;

        this.adminLotesService
            .obtenerLotePorId(this.loteId)
            .pipe(
                finalize(() => {
                    this.cargando = false;
                    this.cd.detectChanges();
                })
            )
            .subscribe({
                next: (data) => {
                    this.lote = data;
                    this.fotoActiva = 0;
                    this.descripcion = data.descripcion;
                    this.fotos =
                        data.mediaList && data.mediaList.length > 0
                            ? data.mediaList.map((m) => ({ url: m.url, descripcion: m.descripcion }))
                            : [{ url: '', descripcion: 'Vista principal' }];
                    this.guardarSnapshot();
                },
                error: (err: Error) => {
                    if (err.message.toLowerCase().includes('no existe')) {
                        this.noEncontrado = true;
                    } else {
                        this.errorCarga = err.message;
                    }
                },
            });
    }

    get totalOfertasActivas(): number {
        if (!this.lote?.ofertas) return 0;
        return this.lote.ofertas.filter(
            (o) => o.estado !== 'ANULADA' && o.estado !== 'RECHAZADA'
        ).length;
    }

    get tieneOfertas(): boolean {
        return this.totalOfertasActivas > 0;
    }

    get estaFinalizadoORetirado(): boolean {
        return this.lote?.estado === 'CERRADO' || this.lote?.estado === 'RETIRADO';
    }

    get ofertasValidas(): OfertaResumen[] {
        return (this.lote?.ofertas ?? []).filter(
            (o) => o.estado === 'ACEPTADA' || o.estado === 'SUPERADA'
        );
    }

    get ofertaGanadora(): OfertaResumen | null {
        return this.ofertasValidas.reduce<OfertaResumen | null>(
            (mayor, o) => (!mayor || o.cantidad > mayor.cantidad ? o : mayor),
            null
        );
    }

    get totalPostores(): number {
        return new Set(this.ofertasValidas.map((o) => o.usuarioId)).size;
    }

    get totalRechazadas(): number {
        return (this.lote?.ofertas ?? []).filter((o) => o.estado === 'RECHAZADA').length;
    }

    get totalAnuladas(): number {
        return (this.lote?.ofertas ?? []).filter((o) => o.estado === 'ANULADA').length;
    }

    get tieneReserva(): boolean {
        return !!this.lote && this.lote.precioReserva > 0;
    }

    // Resultado de la subasta para la ficha de un lote cerrado o retirado
    get resultado(): 'adjudicado' | 'sin-ofertas' | 'bajo-reserva' | 'retirado' {
        if (this.lote?.estado === 'RETIRADO') return 'retirado';
        if (this.lote?.venta) return 'adjudicado';
        if (!this.ofertaGanadora) return 'sin-ofertas';
        return 'bajo-reserva';
    }

    get conservacion(): string {
        return this.lote?.estadoConservacion || 'Sin registrar';
    }

    get puedeEditar(): boolean {
        return !!this.lote && !this.tieneOfertas && !this.estaFinalizadoORetirado;
    }

    get puedeRetirar(): boolean {
        return !!this.lote && !this.estaFinalizadoORetirado;
    }

    private guardarSnapshot(): void {
        this.snapshotInicial = JSON.stringify({
            descripcion: this.descripcion,
            fotos: this.fotos,
            motivoRetiro: this.motivoRetiro,
        });
    }

    tieneCambiosSinGuardar(): boolean {
        if (!this.lote || this.estaFinalizadoORetirado) return false;
        const actual = JSON.stringify({
            descripcion: this.descripcion,
            fotos: this.fotos,
            motivoRetiro: this.motivoRetiro,
        });
        return actual !== this.snapshotInicial;
    }

    @HostListener('window:beforeunload', ['$event'])
    onBeforeUnload(event: BeforeUnloadEvent): void {
        if (this.tieneCambiosSinGuardar()) {
            event.preventDefault();
        }
    }

    agregarFoto(): void {
        this.fotos.push({ url: '', descripcion: '' });
    }

    eliminarFoto(index: number): void {
        if (this.fotos.length > 1) {
            this.fotos.splice(index, 1);
        }
    }

    validarEdicion(): boolean {
        this.erroresEdicion = {};

        if (!this.descripcion.trim() || this.descripcion.trim().length < 10) {
            this.erroresEdicion.descripcion =
                'La descripción debe contener al menos 10 caracteres claros sobre la pieza.';
        }

        const fotoInvalida = this.fotos.some(
            (f) => !f.url.trim() || !/^https?:\/\/.+/i.test(f.url.trim())
        );
        if (this.fotos.length === 0 || fotoInvalida) {
            this.erroresEdicion.fotos =
                'Todas las fotografías deben incluir una URL válida (http:// o https://).';
        }

        return Object.keys(this.erroresEdicion).length === 0;
    }

    guardarCambios(): void {
        this.mensajeExito = null;
        this.errorOperacion = null;

        if (!this.puedeEditar) {
            this.errorOperacion =
                'Este lote ya cuenta con ofertas registradas y no puede modificarse; únicamente puede retirarse dejando constancia del motivo.';
            return;
        }

        if (!this.validarEdicion()) return;

        this.guardandoEdicion = true;
        this.adminLotesService
            .editarLote(this.loteId, {
                descripcion: this.descripcion.trim(),
                mediaList: this.fotos.map((f) => ({
                    url: f.url.trim(),
                    descripcion: f.descripcion.trim() || 'Fotografía de catálogo',
                })),
            })
            .pipe(
                finalize(() => {
                    this.guardandoEdicion = false;
                    this.cd.detectChanges();
                })
            )
            .subscribe({
                next: (loteActualizado) => {
                    this.lote = loteActualizado;
                    this.guardarSnapshot();
                    this.mensajeExito =
                        'Los cambios en la descripción y fotografías del lote se guardaron correctamente.';
                },
                error: (err: Error) => {
                    this.errorOperacion = err.message;
                },
            });
    }

    solicitarConfirmacionRetiro(): void {
        this.errorMotivo = null;
        this.errorOperacion = null;

        if (this.motivoRetiro.trim().length < 15) {
            this.errorMotivo =
                'Debe registrar un motivo detallado de al menos 15 caracteres para dejar constancia.';
            return;
        }

        this.mostrarConfirmacionRetiro = true;
    }

    confirmarRetiro(): void {
        this.retirando = true;
        this.errorOperacion = null;

        this.adminLotesService
            .retirarLote(this.loteId, { motivo: this.motivoRetiro.trim() })
            .pipe(
                finalize(() => {
                    this.retirando = false;
                    this.mostrarConfirmacionRetiro = false;
                    this.cd.detectChanges();
                })
            )
            .subscribe({
                next: (loteRetirado) => {
                    this.lote = loteRetirado;
                    this.motivoRetiro = '';
                    this.guardarSnapshot();
                    this.mensajeExito = this.tieneOfertas
                        ? 'El lote ha sido RETIRADO y el sistema notificó a los participantes que habían ofertado.'
                        : 'El lote ha sido RETIRADO de la subasta con constancia del motivo.';
                },
                error: (err: Error) => {
                    this.errorOperacion = err.message;
                },
            });
    }

    volverAlListado(): void {
        this.router.navigate(['/admin/lotes']);
    }
}