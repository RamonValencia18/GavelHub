import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { finalize } from 'rxjs';
import { AdminLotesService } from '../../services/admin-lotes.service';
import { LoteAdmin } from '../../models/lote-admin.model';
import { IconoComponent } from '../../../shared/icono/icono.component';
import { ConCambiosSinGuardar } from '../../../guards/cambios-sin-guardar.guard';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HORA = 60 * 60 * 1000;
const DIA = 24 * HORA;

@Component({
    selector: 'app-lote-programar-subasta',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterModule, IconoComponent],
    templateUrl: './lote-programar-subasta.component.html',
    styleUrls: [
        '../lote-registrar-lote/lote-registrar.component.css',
        './lote-programar-subasta.component.css',
    ],
})
export class LoteProgramarSubastaComponent implements OnInit, ConCambiosSinGuardar {
    @ViewChild('botonConfirmar') botonConfirmar?: ElementRef<HTMLButtonElement>;

    loteId = '';
    lote: LoteAdmin | null = null;
    cargando = true;
    noEncontrado = false;
    errorCarga: string | null = null;
    recienRegistrado = false;

    apertura = '';
    cierre = '';
    private fechasIniciales = '';

    errores: Record<string, string> = {};
    guardando = false;
    confirmando = false;
    errorOperacion: string | null = null;
    mensajeExito: string | null = null;

    readonly atajosApertura = [
        { etiqueta: 'En 1 hora', calcular: () => this.redondear(Date.now() + HORA) },
        { etiqueta: 'Mañana 9:00', calcular: () => this.manana(9) },
        { etiqueta: 'En 3 días', calcular: () => this.redondear(Date.now() + 3 * DIA) },
    ];

    readonly duraciones = [
        { etiqueta: '1 día', ms: DIA },
        { etiqueta: '3 días', ms: 3 * DIA },
        { etiqueta: '7 días', ms: 7 * DIA },
    ];

    constructor(
        private route: ActivatedRoute,
        private adminLotesService: AdminLotesService,
        private cd: ChangeDetectorRef
    ) { }

    ngOnInit(): void {
        this.loteId = this.route.snapshot.paramMap.get('id') ?? '';
        this.recienRegistrado = this.route.snapshot.queryParamMap.has('nuevo');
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

        this.adminLotesService.obtenerLotePorId(this.loteId).pipe(
            finalize(() => {
                this.cargando = false;
                this.cd.detectChanges();
            })
        ).subscribe({
            next: (lote) => {
                this.lote = lote;
                this.apertura = this.aInput(lote.fechaHoraApertura);
                this.cierre = this.aInput(lote.fechaHoraCierre);
                this.guardarIniciales();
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

    get puedeProgramar(): boolean {
        if (!this.lote) return false;
        if (this.lote.estado === 'BORRADOR') return true;
        const yaAbrio = !!this.lote.fechaHoraApertura && new Date(this.lote.fechaHoraApertura) <= new Date();
        const tieneOfertas = (this.lote.ofertas?.length ?? 0) > 0;
        return this.lote.estado === 'PUBLICADO' && !yaAbrio && !tieneOfertas;
    }

    get minimo(): string {
        return this.aInput(new Date());
    }

    get duracion(): string {
        if (!this.apertura || !this.cierre) return '';
        const ms = new Date(this.cierre).getTime() - new Date(this.apertura).getTime();
        if (ms <= 0) return '';
        const horas = Math.floor(ms / HORA);
        const dias = Math.floor(horas / 24);
        const resto = horas % 24;
        if (dias === 0) return `${horas} ${horas === 1 ? 'hora' : 'horas'}`;
        const textoDias = `${dias} ${dias === 1 ? 'día' : 'días'}`;
        return resto === 0 ? textoDias : `${textoDias} y ${resto} ${resto === 1 ? 'hora' : 'horas'}`;
    }

    formatear(valor: string | Date | null | undefined): string {
        if (!valor) return 'Sin definir';
        return new Intl.DateTimeFormat('es-MX', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
        }).format(new Date(valor));
    }

    usarApertura(fecha: Date): void {
        this.apertura = this.aInput(fecha);
        delete this.errores['apertura'];
    }

    usarDuracion(ms: number): void {
        if (!this.apertura) {
            this.errores['cierre'] = 'Primero elige la fecha de apertura.';
            return;
        }
        this.cierre = this.aInput(new Date(new Date(this.apertura).getTime() + ms));
        delete this.errores['cierre'];
    }

    validar(): boolean {
        this.errores = {};
        const fechaApertura = new Date(this.apertura);
        const fechaCierre = new Date(this.cierre);

        if (!this.apertura) {
            this.errores['apertura'] = 'Indica la fecha y hora de apertura.';
        } else if (fechaApertura <= new Date()) {
            this.errores['apertura'] = 'La apertura debe ser una fecha futura.';
        }

        if (!this.cierre) {
            this.errores['cierre'] = 'Indica la fecha y hora de cierre.';
        } else if (this.apertura && fechaCierre <= fechaApertura) {
            this.errores['cierre'] = 'El cierre debe ser después de la apertura.';
        }

        return Object.keys(this.errores).length === 0;
    }

    solicitarConfirmacion(): void {
        this.errorOperacion = null;
        this.mensajeExito = null;
        if (!this.puedeProgramar) return;
        if (!this.validar()) {
            const campo = this.errores['apertura'] ? 'apertura' : 'cierre';
            setTimeout(() => document.getElementById(campo)?.focus());
            return;
        }
        this.confirmando = true;
        setTimeout(() => this.botonConfirmar?.nativeElement.focus());
    }

    cancelarConfirmacion(): void {
        if (!this.guardando) {
            this.confirmando = false;
        }
    }

    @HostListener('document:keydown.escape')
    alPresionarEscape(): void {
        this.cancelarConfirmacion();
    }

    programar(): void {
        this.guardando = true;
        this.adminLotesService.programarSubasta(this.loteId, {
            fechaHoraApertura: new Date(this.apertura).toISOString(),
            fechaHoraCierre: new Date(this.cierre).toISOString(),
        }).pipe(
            finalize(() => {
                this.guardando = false;
                this.confirmando = false;
                this.cd.detectChanges();
            })
        ).subscribe({
            next: (lote) => {
                this.lote = lote;
                this.recienRegistrado = false;
                this.guardarIniciales();
                this.mensajeExito = 'La subasta quedó programada. El lote ya se ve en el portal y aceptará ofertas desde la apertura.';
            },
            error: (err: Error) => {
                this.errorOperacion = err.message;
            },
        });
    }

    tieneCambiosSinGuardar(): boolean {
        return this.puedeProgramar && JSON.stringify([this.apertura, this.cierre]) !== this.fechasIniciales;
    }

    @HostListener('window:beforeunload', ['$event'])
    alSalirDelNavegador(evento: BeforeUnloadEvent): void {
        if (this.tieneCambiosSinGuardar()) {
            evento.preventDefault();
        }
    }

    private guardarIniciales(): void {
        this.fechasIniciales = JSON.stringify([this.apertura, this.cierre]);
    }

    private redondear(ms: number): Date {
        const fecha = new Date(ms);
        fecha.setMinutes(Math.ceil(fecha.getMinutes() / 15) * 15, 0, 0);
        return fecha;
    }

    private manana(hora: number): Date {
        const fecha = new Date();
        fecha.setDate(fecha.getDate() + 1);
        fecha.setHours(hora, 0, 0, 0);
        return fecha;
    }

    private aInput(valor: string | Date | null | undefined): string {
        if (!valor) return '';
        const fecha = new Date(valor);
        const local = new Date(fecha.getTime() - fecha.getTimezoneOffset() * 60000);
        return local.toISOString().slice(0, 16);
    }
}
