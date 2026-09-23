import type { EstadoOferta } from "../enums";
import { diasEntre } from "./fechas";

export const DIAS_SIN_RESPUESTA_OFERTA = 3;

const TRANSICIONES: Record<EstadoOferta, EstadoOferta[]> = {
  SOLICITADA: ["RECIBIDA", "DESCARTADA"],
  RECIBIDA: ["ELEGIDA", "DESCARTADA"],
  ELEGIDA: ["RECIBIDA"],
  DESCARTADA: ["RECIBIDA"],
};

export function transicionesOferta(estado: EstadoOferta): EstadoOferta[] {
  return TRANSICIONES[estado];
}

type OfertaBase = {
  estado: EstadoOferta;
  importeCentimos: number | null;
  fechaSolicitud: Date;
  fechaRespuesta: Date | null;
};

export type CambioOferta = {
  estado: EstadoOferta;
  importeCentimos?: number;
  fechaRespuesta?: Date;
  validaHasta?: Date;
};

export function aplicarTransicionOferta(
  oferta: OfertaBase,
  nuevo: EstadoOferta,
  fecha: Date,
  datos: { importeCentimos?: number | null; validaHasta?: Date | null } = {},
): CambioOferta {
  if (!TRANSICIONES[oferta.estado].includes(nuevo)) {
    throw new Error(`Transición no permitida: ${oferta.estado} → ${nuevo}`);
  }
  if (nuevo !== "RECIBIDA") return { estado: nuevo };

  const importe = datos.importeCentimos ?? oferta.importeCentimos;
  if (importe === null || importe === undefined || importe <= 0) {
    throw new Error("Para marcar la oferta como recibida hace falta el importe.");
  }
  const cambio: CambioOferta = {
    estado: "RECIBIDA",
    importeCentimos: importe,
    fechaRespuesta: oferta.fechaRespuesta ?? fecha,
  };
  if (datos.validaHasta) cambio.validaHasta = datos.validaHasta;
  return cambio;
}

export function diasSinRespuestaOferta(
  oferta: Pick<OfertaBase, "estado" | "fechaSolicitud">,
  hoy: Date,
): number | null {
  return oferta.estado === "SOLICITADA" ? diasEntre(oferta.fechaSolicitud, hoy) : null;
}

export function requiereSeguimientoOferta(
  oferta: Pick<OfertaBase, "estado" | "fechaSolicitud">,
  hoy: Date,
): boolean {
  const dias = diasSinRespuestaOferta(oferta, hoy);
  return dias !== null && dias >= DIAS_SIN_RESPUESTA_OFERTA;
}

export function ofertaMasBarata(
  ofertas: { id: string; estado: EstadoOferta; importeCentimos: number | null }[],
): string | null {
  let mejor: { id: string; importe: number } | null = null;
  for (const o of ofertas) {
    if ((o.estado !== "RECIBIDA" && o.estado !== "ELEGIDA") || !o.importeCentimos || o.importeCentimos <= 0) continue;
    if (!mejor || o.importeCentimos < mejor.importe) mejor = { id: o.id, importe: o.importeCentimos };
  }
  return mejor?.id ?? null;
}
