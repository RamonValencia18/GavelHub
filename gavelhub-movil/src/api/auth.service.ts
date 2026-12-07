import { isAxiosError } from 'axios';
import cliente, { mensajeDeError } from './cliente';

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

/**
 * Inicia sesión contra el backend de NestJS (/auth/login)
 * Mapea la respuesta y captura errores de red o credenciales.
 */
export const loginService = async (datos: LoginParams): Promise<LoginResponse> => {
  try {
    const respuesta = await cliente.post<LoginResponse | { datos: LoginResponse; token?: string }>(
      '/auth/login',
      {
        correo: datos.correo.trim().toLowerCase(),
        password: datos.contrasena,
      }
    );

    const data = respuesta.data;

    // Maneja respuestas directas o envueltas en { datos: ... }
    if ('datos' in data && data.datos) {
      return {
        token: data.datos.token || (data as any).token,
        usuario: data.datos.usuario,
      };
    }

    return data as LoginResponse;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      // 401 Unauthorized (Credenciales incorrectas)
      if (error.response?.status === 401) {
        throw new Error('Correo o contraseña incorrectos.');
      }

      // 400 Bad Request (Validación de DTO en NestJS)
      if (error.response?.status === 400) {
        const msg = error.response.data?.message;
        const detalle = Array.isArray(msg) ? msg.join(', ') : msg;
        throw new Error(detalle || 'Datos de inicio de sesión inválidos.');
      }

      // Errores 500 o fallos de red/CORS
      throw new Error(mensajeDeError(error));
    }

    throw new Error('Ocurrió un error inesperado al intentar iniciar sesión.');
  }
};