
import type {Oferta } from '../dominio/lote'
import { api, obtenerDatos } from './cliente';

export async function historialDeOfertas(loteId: string): Promise<Oferta[]> {
  return obtenerDatos(await api.get<Oferta[]>(`/lotes/${loteId}/ofertas`));
}