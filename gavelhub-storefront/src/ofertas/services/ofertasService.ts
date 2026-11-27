import { isAxiosError } from 'axios';
import { api } from '../../common/api/client';
import type { Oferta } from '../types/oferta';

export interface CrearOfertaDto {
  cantidad: number;
}

interface ErrorApi {
  error?: string;
  message?: string | string[];
}

function mensajeConflicto(error: unknown): string {
  if (!isAxiosError<ErrorApi>(error)) {
    return 'La subasta cambió mientras realizabas tu oferta. Actualiza el lote e inténtalo de nuevo.';
  }

  const detalle = error.response?.data;
  const tipoError = detalle?.error;
  const mensaje = Array.isArray(detalle?.message)
    ? detalle.message.join(' ')
    : detalle?.message ?? '';

  if (
    tipoError === 'LoteNoAbiertoError' ||
    /no está abierto|subasta fuera de tiempo|fuera del periodo/i.test(mensaje)
  ) {
    return 'Este lote ya cerró y no acepta nuevas ofertas.';
  }

  if (tipoError === 'OfertaInsuficienteError' || /monto minimo valido|oferta insuficiente/i.test(mensaje)) {
    const montoMinimo = mensaje.match(/monto minimo valido es \$?([\d.,]+)/i)?.[1];
    return montoMinimo
      ? `El monto fue insuficiente. La oferta mínima válida es $${montoMinimo}.`
      : 'El monto fue insuficiente. Actualiza la oferta actual y vuelve a intentarlo.';
  }

  return 'La subasta cambió mientras realizabas tu oferta. Actualiza el lote e inténtalo de nuevo.';
}

export const ofertasService = {
  /**
   * Obtiene el historial público de ofertas de un lote.
   * GET /api/lotes/:loteId/ofertas
   */
  async obtenerHistorialPorLote(loteId: string): Promise<Oferta[]> {
    const response = await api.get<Oferta[]>(`/lotes/${loteId}/ofertas`);
    return response.data;
  },

  /**
   * Envía una nueva oferta al Servidor Central NestJS.
   * POST /api/lotes/:loteId/ofertas
   * 
   * Nota: El usuarioId se extrae automáticamente en el servidor vía JWT Header Bearer.
   */
  async realizarOferta(loteId: string, cantidad: number): Promise<Oferta> {
    try {
      const response = await api.post<Oferta>(`/lotes/${loteId}/ofertas`, {
        cantidad,
      });
      return response.data;
    } catch (error: unknown) {
      if (isAxiosError<ErrorApi>(error)) {
        if (error.response?.status === 401) {
          throw new Error('Inicia sesión para realizar una oferta.');
        }

        if (error.response?.status === 409) {
          throw new Error(mensajeConflicto(error));
        }

        if (error.response?.status === 404) {
          throw new Error('Este lote ya no está disponible o tu sesión no pudo verificarse.');
        }
      }

      throw new Error('No pudimos completar tu solicitud en este momento. Inténtalo de nuevo.');
    }
  },
};