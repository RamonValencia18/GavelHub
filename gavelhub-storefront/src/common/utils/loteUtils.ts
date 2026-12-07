import type { EstadoLote } from '../types/enums'
import type { Lote } from '../../lotes/types/lote'
import type { Oferta } from '../../ofertas/types/oferta'

export function getEstadoLoteLabel(estado: EstadoLote) {
  const labels: Record<EstadoLote, string> = {
    ABIERTO: 'Abierto',
    PUBLICADO: 'Abre pronto',
    CERRADO: 'Cerrado',
    RETIRADO: 'Retirado',
  }

  return labels[estado]
}

export function getRemainingTime(fechaCierre: string | Date) {
  const diferencia = new Date(fechaCierre).getTime() - Date.now()

  if (diferencia <= 0) {
    return 'Finalizado'
  }

  const horas = Math.floor(diferencia / (1000 * 60 * 60))
  const minutos = Math.floor(
    (diferencia % (1000 * 60 * 60)) / (1000 * 60),
  )

  return `Quedan ${horas}h ${minutos}m`
}

export interface TiempoRestante {
  dias: number
  horas: number
  minutos: number
  segundos: number
  finalizado: boolean
}

export function calcularTiempoRestante(
  fechaCierre: string | Date,
  ahora: number = Date.now(),
): TiempoRestante {
  const diferencia = Math.max(
    0,
    new Date(fechaCierre).getTime() - ahora,
  )
  const totalSegundos = Math.floor(diferencia / 1000)

  return {
    dias: Math.floor(totalSegundos / 86400),
    horas: Math.floor((totalSegundos % 86400) / 3600),
    minutos: Math.floor((totalSegundos % 3600) / 60),
    segundos: totalSegundos % 60,
    finalizado: diferencia <= 0,
  }
}

// Solo cuentan las ofertas vigentes o superadas
export function ofertasValidas(lote: Lote): Oferta[] {
  return (lote.ofertas ?? []).filter(
    (oferta) => oferta.estado === 'ACEPTADA' || oferta.estado === 'SUPERADA',
  )
}

export function resumenOfertas(lote: Lote) {
  const validas = ofertasValidas(lote)
  const mayor = validas.reduce<number | undefined>(
    (max, oferta) => (max === undefined || oferta.cantidad > max ? oferta.cantidad : max),
    undefined,
  )
  return {
    ofertaMayor: mayor,
    totalOfertas: validas.length,
    postores: new Set(validas.map((oferta) => oferta.usuarioId)).size,
  }
}

export type ResultadoLote = 'en-curso' | 'proximo' | 'vendido' | 'sin-vender' | 'retirado'

export function resultadoLote(lote: Lote): ResultadoLote {
  if (lote.estado === 'RETIRADO') return 'retirado'
  if (lote.estado === 'PUBLICADO') return 'proximo'
  if (lote.estado === 'ABIERTO') return 'en-curso'
  const { ofertaMayor } = resumenOfertas(lote)
  return ofertaMayor !== undefined && ofertaMayor >= (lote.precioReserva ?? 0)
    ? 'vendido'
    : 'sin-vender'
}

// Toma la primera frase de la descripción como título
export function tituloLote(descripcion: string): string {
  const limpia = descripcion.trim()
  const corte = limpia.search(/[.\n](\s|$)/)
  const titulo = corte > 0 ? limpia.slice(0, corte) : limpia
  return titulo.length > 90 ? `${titulo.slice(0, 87).trimEnd()}...` : titulo
}

export function formatearTiempoRestante(tiempo: TiempoRestante): string {
  const dos = (n: number) => String(n).padStart(2, '0')
  if (tiempo.dias > 0) return `${tiempo.dias} d ${tiempo.horas} h ${dos(tiempo.minutos)} min`
  if (tiempo.horas > 0) return `${tiempo.horas} h ${dos(tiempo.minutos)} min ${dos(tiempo.segundos)} s`
  return `${tiempo.minutos} min ${dos(tiempo.segundos)} s`
}

export function esUrgente(tiempo: TiempoRestante): boolean {
  return !tiempo.finalizado && tiempo.dias === 0 && tiempo.horas === 0 && tiempo.minutos < 10
}

export function formatearFecha(fecha: string | Date, conHora = true): string {
  return new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(conHora ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(new Date(fecha))
}
