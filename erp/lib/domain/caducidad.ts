import { diasEntre } from "./fechas";

export type ClaseCaducidad = "VENCIDA" | "PROXIMA" | "FUTURA";

type ConVencimiento = { fechaVencimiento: Date; avisoDias: number };

export function clasificarCaducidad(
  c: ConVencimiento,
  hoy: Date,
): { clase: ClaseCaducidad; diasRestantes: number } {
  const diasRestantes = diasEntre(hoy, c.fechaVencimiento);
  if (diasRestantes < 0) return { clase: "VENCIDA", diasRestantes };
  if (diasRestantes <= c.avisoDias) return { clase: "PROXIMA", diasRestantes };
  return { clase: "FUTURA", diasRestantes };
}

export function textoDias(dias: number): string {
  if (dias < 0) return dias === -1 ? "Venció ayer" : `Venció hace ${-dias} días`;
  if (dias === 0) return "Vence hoy";
  return dias === 1 ? "Vence mañana" : `Vence en ${dias} días`;
}

export function agruparCaducidades<T extends ConVencimiento>(
  items: T[],
  hoy: Date,
): {
  vencidas: (T & { diasRestantes: number })[];
  proximas: (T & { diasRestantes: number })[];
  futuras: (T & { diasRestantes: number })[];
} {
  const grupos = {
    vencidas: [] as (T & { diasRestantes: number })[],
    proximas: [] as (T & { diasRestantes: number })[],
    futuras: [] as (T & { diasRestantes: number })[],
  };

  const ordenados = [...items].sort(
    (a, b) => a.fechaVencimiento.getTime() - b.fechaVencimiento.getTime(),
  );

  for (const item of ordenados) {
    const { clase, diasRestantes } = clasificarCaducidad(item, hoy);
    const conDias = { ...item, diasRestantes };
    if (clase === "VENCIDA") grupos.vencidas.push(conDias);
    else if (clase === "PROXIMA") grupos.proximas.push(conDias);
    else grupos.futuras.push(conDias);
  }

  return grupos;
}
