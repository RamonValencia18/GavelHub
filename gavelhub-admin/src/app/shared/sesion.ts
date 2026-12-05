export const CLAVE_TOKEN = 'gavelhub_admin_token';

export interface DatosSesion {
    sub: string;
    correo: string;
    rol: string;
    exp?: number;
}

export function leerSesion(token: string | null = localStorage.getItem(CLAVE_TOKEN)): DatosSesion | null {
    if (!token) return null;
    try {
        const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const datos = JSON.parse(atob(base64)) as DatosSesion;
        if (datos.exp && datos.exp * 1000 <= Date.now()) return null;
        return datos;
    } catch {
        return null;
    }
}

export function esAdministrador(token?: string | null): boolean {
    return leerSesion(token === undefined ? localStorage.getItem(CLAVE_TOKEN) : token)?.rol === 'ADMIN';
}

export function guardarSesion(token: string): void {
    localStorage.setItem(CLAVE_TOKEN, token);
}

export function borrarSesion(): void {
    localStorage.removeItem(CLAVE_TOKEN);
}
