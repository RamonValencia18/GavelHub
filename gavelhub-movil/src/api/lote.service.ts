
import type { Lote } from '../dominio/lote'
import { api, obtenerDatos } from './cliente';

export async function listarLotes(): Promise<Lote[]> {
  return obtenerDatos(await api.get<Lote[]>('/lotes'));
}

export async function obtenerLote(id: string): Promise<Lote> {
  return obtenerDatos(await api.get<Lote>(`/lotes/${id}`));
}