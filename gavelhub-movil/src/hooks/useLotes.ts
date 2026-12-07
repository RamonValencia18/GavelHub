import { useCallback, useEffect, useState } from 'react'
import { listarLotes } from '../api/lote.service'
import { mensajeDeError } from '../api/cliente'
import type { Lote } from '../dominio/lote'

export function useLotes(intervaloMs?: number) {
  const [lotes, setLotes] = useState<Lote[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const consultar = useCallback(async (silencioso: boolean) => {
    if (!silencioso) setLoading(true)
    try {
      setLotes(await listarLotes())
      setError(null)
    } catch (requestError: unknown) {
      if (!silencioso) setError(mensajeDeError(requestError))
    } finally {
      if (!silencioso) setLoading(false)
    }
  }, [])

  const cargar = useCallback(() => consultar(false), [consultar])

  useEffect(() => {
    void cargar()
    if (!intervaloMs) return
    const intervalo = setInterval(() => void consultar(true), intervaloMs)
    return () => clearInterval(intervalo)
  }, [cargar, consultar, intervaloMs])

  return { lotes, loading, error, recargar: cargar }
}
