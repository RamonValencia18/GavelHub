import { CanDeactivateFn } from '@angular/router';

export interface ConCambiosSinGuardar {
    tieneCambiosSinGuardar(): boolean;
}

export const cambiosSinGuardarGuard: CanDeactivateFn<ConCambiosSinGuardar> = (
    component
) => {
    if (component?.tieneCambiosSinGuardar()) {
        return window.confirm(
            'Tienes cambios sin guardar en el formulario del lote. ¿Seguro que deseas salir y descartarlos?'
        );
    }
    return true;
};
