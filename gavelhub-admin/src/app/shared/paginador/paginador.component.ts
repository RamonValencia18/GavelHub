import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
    selector: 'app-paginador',
    standalone: true,
    template: `
        <div class="paginador">
            <span>Mostrando {{ desde }}–{{ hasta }} de {{ total }}</span>
            <div class="paginador__botones">
                <button type="button" (click)="cambiar.emit(pagina - 1)" [disabled]="pagina <= 1">Anterior</button>
                <span class="paginador__actual">Página {{ pagina }} de {{ totalPaginas }}</span>
                <button type="button" (click)="cambiar.emit(pagina + 1)" [disabled]="pagina >= totalPaginas">Siguiente</button>
            </div>
        </div>
    `,
    styles: [`
        .paginador {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            padding: 10px 14px;
            border-top: 1px solid #e6dfd5;
            background: #faf8f5;
            font-size: 13px;
            color: #5c6470;
        }

        .paginador__botones {
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .paginador__actual {
            font-variant-numeric: tabular-nums;
        }

        button {
            min-height: 34px;
            padding: 0 12px;
            border: 1px solid #d6cdbf;
            border-radius: 8px;
            background: #ffffff;
            font: inherit;
            font-size: 12px;
            font-weight: 600;
            color: #090d16;
            cursor: pointer;
        }

        button:disabled {
            color: #9ca3af;
            cursor: not-allowed;
        }

        button:focus-visible {
            outline: none;
            box-shadow: 0 0 0 3px rgba(180, 138, 62, 0.3);
        }
    `],
})
export class PaginadorComponent {
    @Input() total = 0;
    @Input() pagina = 1;
    @Input() porPagina = 10;
    @Output() cambiar = new EventEmitter<number>();

    get totalPaginas(): number {
        return Math.max(1, Math.ceil(this.total / this.porPagina));
    }

    get desde(): number {
        return this.total === 0 ? 0 : (this.pagina - 1) * this.porPagina + 1;
    }

    get hasta(): number {
        return Math.min(this.pagina * this.porPagina, this.total);
    }
}
