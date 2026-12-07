import type { Oferta } from '../dominio/lote'
import { api, obtenerDatos } from './cliente';

export async function historialDeOfertas(loteId: string): Promise<Oferta[]> {
  return obtenerDatos(await api.get<Oferta[]>(`/lotes/${loteId}/ofertas`));
}

export async function realizarOferta(loteId: string, cantidad: number): Promise<Oferta> {
  return obtenerDatos(
    await api.post<Oferta>(`/lotes/${loteId}/ofertas`, { cantidad })
  );
}