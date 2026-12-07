import { useCallback, useEffect, useState } from 'react'
import { listarLotes } from '../api/lote.service'
import { mensajeDeError } from '../api/cliente'
import type { Lote } from '../dominio/lote'

export function useLotes() {
  const [lotes, setLotes] = useState<Lote[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const cargar = useCallback(async () => {
    setLoading(true)
    try {
      setLotes(await listarLotes())
      setError(null)
    } catch (requestError: unknown) {
      setError(mensajeDeError(requestError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void cargar()
  }, [cargar])

  return { lotes, loading, error, recargar: cargar }
}
