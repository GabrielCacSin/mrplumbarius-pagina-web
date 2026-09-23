import { diasEntre } from "./fechas";

export const DIAS_AVISO_PAGO_COBRO = 7;

export type EstadoVencimiento = "PAGADO" | "VENCIDO" | "PROXIMO" | "PENDIENTE";

type ConVencimiento = { pagadoEl: Date | null; vencimiento: Date | null };

export function estadoVencimiento(item: ConVencimiento, hoy: Date): EstadoVencimiento {
  if (item.pagadoEl) return "PAGADO";
  if (!item.vencimiento) return "PENDIENTE";
  const dias = diasEntre(hoy, item.vencimiento);
  if (dias < 0) return "VENCIDO";
  if (dias <= DIAS_AVISO_PAGO_COBRO) return "PROXIMO";
  return "PENDIENTE";
}

export function agruparVencimientos<T extends ConVencimiento>(
  items: T[],
  hoy: Date,
): {
  vencidos: (T & { dias: number | null })[];
  proximos: (T & { dias: number | null })[];
  otros: (T & { dias: number | null })[];
} {
  const grupos = {
    vencidos: [] as (T & { dias: number | null })[],
    proximos: [] as (T & { dias: number | null })[],
    otros: [] as (T & { dias: number | null })[],
  };
  const clave = (i: T) => (i.vencimiento ? i.vencimiento.getTime() : Number.POSITIVE_INFINITY);
  for (const item of [...items].sort((a, b) => clave(a) - clave(b))) {
    const estado = estadoVencimiento(item, hoy);
    if (estado === "PAGADO") continue;
    const conDias = { ...item, dias: item.vencimiento ? diasEntre(hoy, item.vencimiento) : null };
    if (estado === "VENCIDO") grupos.vencidos.push(conDias);
    else if (estado === "PROXIMO") grupos.proximos.push(conDias);
    else grupos.otros.push(conDias);
  }
  return grupos;
}
