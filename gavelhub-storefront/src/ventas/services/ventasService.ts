import { api } from '../../common/api/client';
import { listarLotes } from '../../lotes/services/lotesService';
import type { VentaConDetalle, VentaDelParticipante } from '../types/venta';

export const ventasService = {
  async listarMias(): Promise<VentaConDetalle[]> {
    const [respuesta, lotes] = await Promise.all([
      api.get<VentaDelParticipante[]>('/ventas/mis-lotes'),
      listarLotes(),
    ]);
    const porId = new Map(lotes.map((lote) => [lote.id, lote]));

    return respuesta.data.map((venta) => ({
      id: venta.id,
      estadoPago: venta.estadoPago,
      usuarioId: venta.usuario.id,
      loteId: venta.lote.id,
      lote: porId.get(venta.lote.id),
      monto: venta.montoFinal ?? undefined,
      fechaLimitePago: venta.fechaLimitePago,
      fechaPago: venta.fechaPago,
      entregado: venta.entregado,
      fechaEntrega: venta.fechaEntrega,
    }));
  },
};
