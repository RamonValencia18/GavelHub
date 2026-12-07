// Guarda el token en memoria, separado para que cliente.ts y auth.service.ts no se importen entre sí
let tokenActivo: string | null = null;

export function guardarToken(token: string): void {
  tokenActivo = token;
}

export function obtenerToken(): string | null {
  return tokenActivo;
}

export function limpiarSesion(): void {
  tokenActivo = null;
}

// Lee el id del usuario (campo sub) del JWT sin llamar al servidor
export function obtenerUsuarioId(): string | null {
  const parte = tokenActivo?.split('.')[1];
  if (!parte) return null;
  try {
    const base64 = parte.replace(/-/g, '+').replace(/_/g, '/');
    const relleno = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const datos = JSON.parse(atob(relleno)) as { sub?: unknown };
    return typeof datos.sub === 'string' ? datos.sub : null;
  } catch {
    return null;
  }
}
