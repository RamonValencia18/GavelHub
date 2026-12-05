export interface UsuarioAdmin {
    id: string;
    correo: string;
    rol: 'ADMIN' | 'USER';
    bloqueado: boolean;
    motivoBloqueo: string | null;
    totalOfertas: number;
    lotesGanados: number;
    pagosIncumplidos: number;
}
