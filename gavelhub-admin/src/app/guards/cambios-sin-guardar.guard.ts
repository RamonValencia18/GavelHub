import { CanDeactivateFn } from '@angular/router';
import { LoteEditarRetirarComponent } from '../lotes/components/lote-editar-retirar/lote-editar-retirar.component';

export const cambiosSinGuardarGuard: CanDeactivateFn<LoteEditarRetirarComponent> = (
    component
) => {
    if (component.tieneCambiosSinGuardar()) {
        return window.confirm(
            'Tienes cambios sin guardar en el formulario del lote. ¿Seguro que deseas salir y descartarlos?'
        );
    }
    return true;
};