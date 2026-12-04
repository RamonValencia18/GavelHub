import { CommonModule } from "@angular/common";
import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, HostListener, ViewChild } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Router, RouterModule } from "@angular/router";
import { finalize } from "rxjs";
import { AdminLotesService } from "../../services/admin-lotes.service";
import { IconoComponent } from "../../../shared/icono/icono.component";
import { ConCambiosSinGuardar } from "../../../guards/cambios-sin-guardar.guard";

interface FotoFormItem {
    url: string;
    descripcion: string;
    rota?: boolean;
    subiendo?: boolean;
    errorSubida?: string;
}

interface OpcionConservacion {
    valor: string;
    descripcion: string;
    nivel: number;
}

const TIPOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];
const PESO_MAXIMO = 5 * 1024 * 1024;

const CAMPO_POR_ERROR: Record<string, string> = {
    descripcion: "descripcion",
    conservacion: "conservacion-0",
    precioSalida: "precioSalida",
    incremento: "incrementoMinimo",
    reserva: "precioReserva",
    fotos: "fotoUrl0",
};

@Component({
    selector: 'app-lote-registrar',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterModule, IconoComponent],
    templateUrl: './lote-registrar.component.html',
    styleUrls: ['./lote-registrar.component.css'],
})
export class LoteRegistrarComponent implements AfterViewInit, ConCambiosSinGuardar {
    @ViewChild("campoDescripcion") campoDescripcion?: ElementRef<HTMLTextAreaElement>;

    readonly opcionesConservacion: OpcionConservacion[] = [
        { valor: "Excelente", descripcion: "Como nueva, sin marcas", nivel: 5 },
        { valor: "Muy buena", descripcion: "Detalles mínimos de uso", nivel: 4 },
        { valor: "Buena", descripcion: "Desgaste normal visible", nivel: 3 },
        { valor: "Regular", descripcion: "Daños o faltantes notables", nivel: 2 },
        { valor: "Para restaurar", descripcion: "Necesita reparación", nivel: 1 },
    ];
    readonly niveles = [1, 2, 3, 4, 5];

    descripcion = "";
    estadoConservacion = "";
    precioSalida: number | null = null;
    incrementoMinimo: number | null = null;
    tieneReserva = false;
    precioReserva: number | null = null;
    fotos: FotoFormItem[] = [{ url: "", descripcion: "Vista principal" }];

    errores: Record<string, string> = {};
    guardando = false;
    arrastrando = false;
    private guardado = false;
    errorOperacion: string | null = null;

    constructor(
        private adminLotesService: AdminLotesService,
        private router: Router,
        private cd: ChangeDetectorRef
    ) { }

    ngAfterViewInit(): void {
        this.campoDescripcion?.nativeElement.focus();
    }

    get totalCaracteres(): number {
        return this.descripcion.trim().length;
    }

    get portada(): FotoFormItem | null {
        return this.fotos.find((f) => this.esUrlValida(f.url) && !f.rota) ?? null;
    }

    get subiendoFotos(): boolean {
        return this.fotos.some((f) => f.subiendo);
    }

    esUrlValida(url: string): boolean {
        return /^https?:\/\/.+/i.test(url.trim());
    }

    marcarRota(foto: FotoFormItem): void {
        foto.rota = true;
    }

    cambiarUrl(foto: FotoFormItem): void {
        foto.rota = false;
    }

    agregarArchivos(lista: FileList | null | undefined): void {
        if (!lista) return;
        for (const archivo of Array.from(lista)) {
            const vacia = this.fotos.find((f) => !f.url.trim() && !f.subiendo);
            const foto = vacia ?? this.nuevaFila();
            this.subir(foto, archivo);
        }
    }

    reemplazarArchivo(foto: FotoFormItem, input: HTMLInputElement): void {
        const archivo = input.files?.[0];
        if (archivo) this.subir(foto, archivo);
        input.value = "";
    }

    soltarArchivos(evento: DragEvent): void {
        evento.preventDefault();
        this.arrastrando = false;
        this.agregarArchivos(evento.dataTransfer?.files);
    }

    private subir(foto: FotoFormItem, archivo: File): void {
        foto.errorSubida = undefined;
        if (!TIPOS_PERMITIDOS.includes(archivo.type)) {
            foto.errorSubida = "Solo se aceptan imágenes JPG, PNG o WEBP.";
            return;
        }
        if (archivo.size > PESO_MAXIMO) {
            foto.errorSubida = "La imagen pesa más de 5 MB.";
            return;
        }
        if (!foto.descripcion.trim()) {
            foto.descripcion = archivo.name.replace(/\.[^.]+$/, "");
        }
        foto.subiendo = true;
        this.adminLotesService.subirImagen(archivo).pipe(
            finalize(() => {
                foto.subiendo = false;
                this.cd.detectChanges();
            })
        ).subscribe({
            next: (url) => {
                foto.url = url;
                foto.rota = false;
            },
            error: (err: Error) => {
                foto.errorSubida = err.message;
            }
        });
    }

    private nuevaFila(): FotoFormItem {
        const foto: FotoFormItem = { url: "", descripcion: "" };
        this.fotos.push(foto);
        return foto;
    }

    agregarFoto(): void {
        this.fotos.push({ url: "", descripcion: "" });
        setTimeout(() => document.getElementById("fotoUrl" + (this.fotos.length - 1))?.focus());
    }

    eliminarFoto(index: number): void {
        if (this.fotos.length > 1) {
            this.fotos.splice(index, 1);
        }
    }

    validar(): boolean {
        this.errores = {};

        if (this.descripcion.trim().length < 10) {
            this.errores["descripcion"] = "La descripción debe tener al menos 10 caracteres.";
        }
        if (!this.estadoConservacion) {
            this.errores["conservacion"] = "Selecciona el estado de conservación del lote.";
        }
        if (this.precioSalida === null || this.precioSalida <= 0) {
            this.errores["precioSalida"] = "El precio de salida debe ser mayor a 0.";
        }
        if (this.incrementoMinimo === null || this.incrementoMinimo <= 0) {
            this.errores["incremento"] = "El incremento mínimo debe ser mayor a 0.";
        }
        if (this.tieneReserva) {
            if (this.precioReserva === null || this.precioReserva <= 0) {
                this.errores["reserva"] = "Captura el precio de reserva o apaga la opción.";
            } else if (this.precioSalida !== null && this.precioReserva <= this.precioSalida) {
                this.errores["reserva"] = "La reserva debe ser mayor que el precio de salida.";
            }
        }
        const fotoInvalida = this.fotos.some((f) => !this.esUrlValida(f.url));
        if (fotoInvalida) {
            this.errores["fotos"] = "Todas las fotografías necesitan una URL que empiece con http:// o https://.";
        }
        return Object.keys(this.errores).length === 0;
    }

    registrar(): void {
        this.errorOperacion = null;
        if (this.subiendoFotos) {
            return;
        }
        if (!this.validar()) {
            this.enfocarPrimerError();
            return;
        }
        this.guardando = true;
        this.adminLotesService.crearLote({
            descripcion: this.descripcion.trim(),
            estadoConservacion: this.estadoConservacion,
            precioSalida: Number(this.precioSalida),
            incrementoMinimo: Number(this.incrementoMinimo),
            precioReserva: this.tieneReserva ? Number(this.precioReserva) : undefined,
            mediaList: this.fotos.map((f) => ({ url: f.url.trim(), descripcion: f.descripcion.trim() })),
        }).pipe(
            finalize(() => {
                this.guardando = false;
                this.cd.detectChanges();
            })
        ).subscribe({
            next: (lote) => {
                this.guardado = true;
                this.router.navigate(['/admin/lotes', lote.id, 'programar'], {
                    queryParams: { nuevo: 1 }
                });
            },
            error: (err) => {
                this.errorOperacion = err?.message || "Ocurrió un error al registrar el lote.";
            }
        });
    }

    tieneCambiosSinGuardar(): boolean {
        if (this.guardado) return false;
        const fotosConDatos = this.fotos.some(
            (f) => f.url.trim() || (f.descripcion.trim() && f.descripcion !== "Vista principal")
        );
        return !!(
            this.descripcion.trim() ||
            this.estadoConservacion ||
            this.precioSalida !== null ||
            this.incrementoMinimo !== null ||
            this.tieneReserva ||
            fotosConDatos
        );
    }

    @HostListener("window:beforeunload", ["$event"])
    alSalirDelNavegador(evento: BeforeUnloadEvent): void {
        if (this.tieneCambiosSinGuardar()) {
            evento.preventDefault();
        }
    }

    private enfocarPrimerError(): void {
        const primero = Object.keys(this.errores)[0];
        const id = CAMPO_POR_ERROR[primero];
        if (id) {
            setTimeout(() => document.getElementById(id)?.focus());
        }
    }
}
