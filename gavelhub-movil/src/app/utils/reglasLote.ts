import type { Lote, Oferta } from "../../dominio/lote";

export interface TiempoRestante {
  dias: number; horas: number; minutos: number; segundos: number; finalizado: boolean;
}

export function calcularTiempoRestante(fechaCierre: string | Date, ahora: number = Date.now()): TiempoRestante {
  const diferencia = Math.max(0, new Date(fechaCierre).getTime() - ahora);
  const totalSegundos = Math.floor(diferencia / 1000);
  return {
    dias: Math.floor(totalSegundos / 86400),
    horas: Math.floor((totalSegundos % 86400) / 3600),
    minutos: Math.floor((totalSegundos % 3600) / 60),
    segundos: totalSegundos % 60,
    finalizado: diferencia <= 0,
  };
}

// Solo cuentan las ofertas vigentes o superadas
export function ofertasValidas(lote: Lote): Oferta[] {
  return (lote.ofertas ?? []).filter((o) => o.estado === 'ACEPTADA' || o.estado === 'SUPERADA');
}

export function resumenOfertas(lote: Lote) {
  const validas = ofertasValidas(lote);
  const mayor = validas.reduce<number | undefined>(
    (max, o) => (max === undefined || o.cantidad > max ? o.cantidad : max), undefined);
  return {
    ofertaMayor: mayor,
    totalOfertas: validas.length,
    postores: new Set(validas.map((o) => o.usuarioId)).size,
  };
}

// Toma la primera frase de la descripción como título
export function tituloLote(descripcion: string): string {
  const limpia = descripcion.trim();
  const corte = limpia.search(/[.\n](\s|$)/);
  const titulo = corte > 0 ? limpia.slice(0, corte) : limpia;
  return titulo.length > 90 ? `${titulo.slice(0, 87).trimEnd()}...` : titulo;
}

export function formatearTiempoRestante(t: TiempoRestante): string {
  const dos = (n: number) => String(n).padStart(2, '0');
  if (t.dias > 0) return `${t.dias} d ${t.horas} h ${dos(t.minutos)} min`;
  if (t.horas > 0) return `${t.horas} h ${dos(t.minutos)} min ${dos(t.segundos)} s`;
  return `${t.minutos} min ${dos(t.segundos)} s`;
}

export function esUrgente(t: TiempoRestante): boolean {
  return !t.finalizado && t.dias === 0 && t.horas === 0 && t.minutos < 10;
}

export function formatearMoneda(valor: number): string {
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(valor);
}

export function formatearFecha(fecha: string | Date): string {
  return new Intl.DateTimeFormat('es-MX', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(new Date(fecha));
}