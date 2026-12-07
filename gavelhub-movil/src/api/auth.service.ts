import { isAxiosError } from 'axios';
import cliente, { mensajeDeError, obtenerDatos } from './cliente';
import { guardarToken } from './sesion';

export interface LoginParams {
  correo: string;
  contrasena: string;
}

export interface Usuario {
  id: string;
  correo: string;
  rol: 'ADMIN' | 'COMPRADOR' | 'VENDEDOR';
  nombre?: string;
}

export interface LoginResponse {
  token: string;
  usuario: Usuario;
}

export { obtenerToken, obtenerUsuarioId, limpiarSesion } from './sesion';

export const loginService = async (datos: LoginParams): Promise<LoginResponse> => {
  try {
    const respuesta = await cliente.post('/auth/login', {
      correo: datos.correo.trim().toLowerCase(),
      password: datos.contrasena,
    });

    // Desenvuelve { exito, datos } si el backend usa RespuestaUniforme
    const payload = obtenerDatos<any>(respuesta);

    const tokenExtraido =
      payload?.token ??
      payload?.access_token ??
      payload?.accessToken ??
      (respuesta.data as any)?.token ??
      null;

    if (!tokenExtraido) {
      throw new Error('El servidor no devolvió un token válido al iniciar sesión.');
    }

    guardarToken(tokenExtraido);

    return {
      token: tokenExtraido,
      usuario: payload?.usuario ?? payload?.user,
    };
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      if (error.response?.status === 401) {
        throw new Error('Correo o contraseña incorrectos.');
      }

      if (error.response?.status === 400) {
        const msg = error.response.data?.message;
        const detalle = Array.isArray(msg) ? msg.join(', ') : msg;
        throw new Error(detalle || 'Datos de inicio de sesión inválidos.');
      }

      throw new Error(mensajeDeError(error));
    }

    throw error instanceof Error
      ? error
      : new Error('Ocurrió un error inesperado al intentar iniciar sesión.');
  }
};