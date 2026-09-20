import { diasEntre } from "./fechas";

export type EstadoPresupuesto = "PENDIENTE_ENVIO" | "ENVIADO" | "ACEPTADO" | "RECHAZADO";
export type EstadoObra =
  | "PRESUPUESTANDO"
  | "ACEPTADA"
  | "EN_CURSO"
  | "TERMINADA"
  | "CERRADA"
  | "CANCELADA";

export const UMBRAL_SIN_RESPUESTA_DIAS = 7;

export type PresupuestoBasico = {
  estado: EstadoPresupuesto;
  validoHasta: Date;
  fechaEnvio: Date | null;
};

// "Caducado" se deriva: no se guarda, para no depender de procesos programados.
export function estadoVisible(p: PresupuestoBasico, hoy: Date): EstadoPresupuesto | "CADUCADO" {
  if (p.estado === "ENVIADO" && diasEntre(hoy, p.validoHasta) < 0) return "CADUCADO";
  return p.estado;
}

export function diasSinRespuesta(p: PresupuestoBasico, hoy: Date): number | null {
  if (p.estado !== "ENVIADO" || !p.fechaEnvio) return null;
  return diasEntre(p.fechaEnvio, hoy);
}

export function requiereSeguimiento(p: PresupuestoBasico, hoy: Date): boolean {
  const dias = diasSinRespuesta(p, hoy);
  return dias !== null && dias >= UMBRAL_SIN_RESPUESTA_DIAS;
}

const TRANSICIONES: Record<EstadoPresupuesto, EstadoPresupuesto[]> = {
  PENDIENTE_ENVIO: ["ENVIADO"],
  ENVIADO: ["ACEPTADO", "RECHAZADO"],
  ACEPTADO: ["ENVIADO"],
  RECHAZADO: ["ENVIADO"],
};

export function transicionesPermitidas(desde: EstadoPresupuesto): EstadoPresupuesto[] {
  return TRANSICIONES[desde];
}

export type CambioEstado = {
  estado: EstadoPresupuesto;
  fechaEnvio: Date | null;
  fechaRespuesta: Date | null;
};

export function aplicarTransicion(
  actual: CambioEstado,
  nuevo: EstadoPresupuesto,
  fecha: Date,
): CambioEstado {
  if (!TRANSICIONES[actual.estado].includes(nuevo)) {
    throw new Error(`No se puede pasar de ${actual.estado} a ${nuevo}`);
  }
  if (nuevo === "ENVIADO") {
    return { estado: nuevo, fechaEnvio: actual.fechaEnvio ?? fecha, fechaRespuesta: null };
  }
  return { estado: nuevo, fechaEnvio: actual.fechaEnvio, fechaRespuesta: fecha };
}

export function obraTrasAceptar(estadoObra: EstadoObra): EstadoObra {
  return estadoObra === "PRESUPUESTANDO" ? "ACEPTADA" : estadoObra;
}
