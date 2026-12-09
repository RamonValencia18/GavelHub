// Separado de cliente.ts para evitar el import circular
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

let alExpirar: (() => void) | null = null;

export function registrarAlExpirar(accion: () => void): () => void {
  alExpirar = accion;
  return () => { if (alExpirar === accion) alExpirar = null; };
}

export function expirarSesion(): void {
  if (!tokenActivo) return;
  tokenActivo = null;
  alExpirar?.();
}

// Lee el id (sub) del JWT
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
