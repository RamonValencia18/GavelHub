import type { EstadoPago } from '../types/enums'

export function getEstadoPagoLabel(estado: EstadoPago) {
  const labels: Record<EstadoPago, string> = {
    PENDIENTE: 'Pago pendiente',
    PAGADO: 'Pagado',
    CANCELADO: 'Venta cancelada',
    INCUMPLIDO: 'Pago no recibido',
  }

  return labels[estado]
}

export function getEstadoPagoMensaje(estado: EstadoPago) {
  const mensajes: Record<EstadoPago, string> = {
    PENDIENTE: 'La casa de subastas confirmará tu pago en cuanto lo reciba.',
    PAGADO: 'Pago confirmado. Tu adjudicación está completa.',
    CANCELADO: 'Esta venta fue cancelada por la casa de subastas.',
    INCUMPLIDO: 'No recibimos tu pago dentro del plazo, así que la adjudicación se canceló.',
  }

  return mensajes[estado]
}