export type UsuarioRol = 'ADMIN' | 'USER';

export interface Usuario {
  id: string;
  correo: string;
  contrasena: string;
  rol: UsuarioRol;
  bloqueado?: boolean;
  motivoBloqueo?: string | null;
}

export interface UsuarioAdmin {
  id: string;
  correo: string;
  rol: UsuarioRol;
  bloqueado: boolean;
  motivoBloqueo: string | null;
  totalOfertas: number;
  lotesGanados: number;
  pagosIncumplidos: number;
}
