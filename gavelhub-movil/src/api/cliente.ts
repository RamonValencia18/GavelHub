import axios, { type AxiosResponse } from 'axios';

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

export const api = axios.create({
  baseURL: API_URL,
  timeout: 10000, // si en 10 s no responde, se considera error
  headers: { 'Content-Type': 'application/json' },
});

interface RespuestaUniforme<T> { exito: boolean; datos: T; timestamp: string; }

export function obtenerDatos<T>(respuesta: AxiosResponse<T | RespuestaUniforme<T>>): T {
  const contenido = respuesta.data;
  if (contenido && typeof contenido === 'object' && 'exito' in contenido && 'datos' in contenido) {
    return contenido.datos;
  }
  return contenido as T;
}

export function mensajeDeError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return `No hay conexión con el servidor (${API_URL}).`;
    const mensaje = (error.response.data as { message?: string | string[] } | undefined)?.message;
    if (mensaje) return Array.isArray(mensaje) ? mensaje.join(' ') : mensaje;
  }
  return 'Ocurrió un error inesperado. Intenta de nuevo.';
}

export default api;