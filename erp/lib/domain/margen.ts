export const MARGEN_BAJO_PORCENTAJE = 10;

export function sumarCentimos(valores: number[]): number {
  return valores.reduce((total, valor) => total + valor, 0);
}

export function ingresosAceptados(presupuestos: { estado: string; baseCentimos: number }[]): number {
  return sumarCentimos(presupuestos.filter((p) => p.estado === "ACEPTADO").map((p) => p.baseCentimos));
}

export function calcularMargen(
  ingresosCentimos: number,
  costesCentimos: number,
): { margenCentimos: number; porcentaje: number | null } {
  const margenCentimos = ingresosCentimos - costesCentimos;
  const porcentaje = ingresosCentimos === 0 ? null : Math.round((margenCentimos / ingresosCentimos) * 1000) / 10;
  return { margenCentimos, porcentaje };
}

export type NivelMargen = "sin-datos" | "perdida" | "bajo" | "correcto";

export function nivelMargen(ingresosCentimos: number, costesCentimos: number): NivelMargen {
  if (ingresosCentimos === 0) return "sin-datos";
  const { margenCentimos, porcentaje } = calcularMargen(ingresosCentimos, costesCentimos);
  if (margenCentimos < 0) return "perdida";
  if (porcentaje !== null && porcentaje < MARGEN_BAJO_PORCENTAJE) return "bajo";
  return "correcto";
}

export function costesPorCategoria<C extends string>(
  gastos: { categoria: C; baseCentimos: number }[],
): Partial<Record<C, number>> {
  const total: Partial<Record<C, number>> = {};
  for (const gasto of gastos) {
    total[gasto.categoria] = (total[gasto.categoria] ?? 0) + gasto.baseCentimos;
  }
  return total;
}
