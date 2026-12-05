import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconoComponent } from '../icono/icono.component';

@Component({
    selector: 'app-no-encontrado',
    standalone: true,
    imports: [RouterLink, IconoComponent],
    template: `
        <section class="vacio">
            <span class="vacio__icono"><app-icono nombre="buscar" tamano="26" /></span>
            <h1 class="vacio__titulo">Página no encontrada</h1>
            <p class="vacio__texto">La dirección no corresponde a ninguna sección del panel.</p>
            <a routerLink="/admin/resumen" class="vacio__boton">Ir al resumen</a>
        </section>
    `,
    styles: [`
        :host {
            display: block;
            padding: 48px 24px;
            font-family: 'Inter', system-ui, -apple-system, sans-serif;
        }

        .vacio {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 10px;
            max-width: 520px;
            margin: 0 auto;
            padding: 40px 32px;
            border: 1px solid #e6dfd5;
            border-radius: 14px;
            background: #ffffff;
            text-align: center;
        }

        .vacio__icono {
            display: grid;
            place-items: center;
            width: 56px;
            height: 56px;
            border-radius: 50%;
            background: #f1ece4;
            color: #8a6420;
        }

        .vacio__titulo {
            margin: 0;
            font-family: Georgia, 'Times New Roman', serif;
            font-size: 24px;
            color: #090d16;
        }

        .vacio__texto {
            margin: 0 0 8px;
            font-size: 14px;
            color: #5c6470;
        }

        .vacio__boton {
            display: inline-flex;
            align-items: center;
            min-height: 44px;
            padding: 0 22px;
            border-radius: 10px;
            background: #090d16;
            color: #ffffff;
            font-size: 14px;
            font-weight: 600;
            text-decoration: none;
        }

        .vacio__boton:focus-visible {
            outline: none;
            box-shadow: 0 0 0 3px rgba(180, 138, 62, 0.35);
        }
    `],
})
export class NoEncontradoComponent {}
