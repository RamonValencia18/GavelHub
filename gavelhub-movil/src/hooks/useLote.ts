import { useCallback, useEffect, useState } from 'react';
import { obtenerLote } from '@/api/lote.service';
import { mensajeDeError } from '@/api/cliente';
import type { Lote } from '../dominio/lote'

export function useLote(id: string | undefined) {
  const [lote, setLote] = useState<Lote | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    if (!id) return;
    try {
      setLote(await obtenerLote(id));
      setError(null);
    } catch (e) {
      setError(mensajeDeError(e)); // si falla, se quedan los últimos datos
    } finally {
      setCargando(false);
    }
  }, [id]);

  useEffect(() => {
    void cargar();
    const intervalo = setInterval(() => void cargar(), 10000);
    return () => clearInterval(intervalo); // se detiene al salir de la pantalla
  }, [cargar]);

  return { lote, cargando, error, recargar: cargar };
}