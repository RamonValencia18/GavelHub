import { Component, Input } from '@angular/core';

@Component({
    selector: 'app-icono',
    standalone: true,
    host: { class: 'icono' },
    styles: [`
        :host {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            vertical-align: -0.125em;
            line-height: 0;
        }
    `],
    template: `
        <svg [attr.width]="tamano" [attr.height]="tamano" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
            aria-hidden="true" focusable="false">
            @switch (nombre) {
                @case ('mazo') {
                    <path d="m14.5 12.5-8 8a2.119 2.119 0 1 1-3-3l8-8" />
                    <path d="m16 16 6-6" />
                    <path d="m8 8 6-6" />
                    <path d="m9 7 8 8" />
                    <path d="m21 11-8-8" />
                }
                @case ('cerrar') {
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                }
                @case ('alerta') {
                    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
                    <path d="M12 9v4" />
                    <path d="M12 17h.01" />
                }
                @case ('flecha-izquierda') {
                    <path d="m12 19-7-7 7-7" />
                    <path d="M19 12H5" />
                }
                @case ('buscar') {
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                }
                @case ('reloj') {
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 6v6l4 2" />
                }
                @case ('lapiz') {
                    <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
                    <path d="m15 5 4 4" />
                }
                @case ('ojo') {
                    <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                    <circle cx="12" cy="12" r="3" />
                }
                @case ('mas') {
                    <path d="M5 12h14" />
                    <path d="M12 5v14" />
                }
                @case ('imagen') {
                    <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                    <circle cx="9" cy="9" r="2" />
                    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                }
                @case ('basura') {
                    <path d="M3 6h18" />
                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                }
                @case ('check') {
                    <path d="M20 6 9 17l-5-5" />
                }
                @case ('info') {
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 16v-4" />
                    <path d="M12 8h.01" />
                }
                @case ('subir') {
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <path d="m17 8-5-5-5 5" />
                    <path d="M12 3v12" />
                }
                @case ('enlace') {
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                }
                @case ('historial') {
                    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                    <path d="M3 3v5h5" />
                    <path d="M12 7v5l4 2" />
                }
            }
        </svg>
    `,
})
export class IconoComponent {
    @Input({ required: true }) nombre!: string;

    @Input() tamano: string | number = '1em';
}
