import type { ReactNode } from "react";

/*
 * Sistema de etiquetas: cada tipo de información tiene una apariencia propia para no confundirse.
 *  - Categoria: qué ES algo (tipo de obra, de cliente…). Contorno neutro, sin relleno.
 *  - Estado: en qué punto está (obra, presupuesto…). Relleno suave con punto de color; un color por estado.
 *  - Alerta: algo que requiere atención. Relleno fuerte con icono; el amarillo solo se usa aquí.
 *  - Progreso: cuánto falta. Barra + fracción.
 * Nunca se transmite información solo con el color: todas llevan texto.
 */

const ESTADO = {
  gris: { caja: "bg-slate-100 text-slate-900 ring-slate-300", punto: "bg-slate-500" },
  violeta: { caja: "bg-violet-100 text-violet-950 ring-violet-300", punto: "bg-violet-600" },
  celeste: { caja: "bg-sky-100 text-sky-950 ring-sky-300", punto: "bg-sky-600" },
  azul: { caja: "bg-blue-100 text-blue-950 ring-blue-300", punto: "bg-blue-600" },
  turquesa: { caja: "bg-teal-100 text-teal-950 ring-teal-300", punto: "bg-teal-600" },
  verde: { caja: "bg-green-100 text-green-950 ring-green-300", punto: "bg-green-600" },
  rojo: { caja: "bg-red-100 text-red-950 ring-red-300", punto: "bg-red-600" },
} as const;

export type TonoEstado = keyof typeof ESTADO;

export function Estado({ tono = "gris", children }: { tono?: TonoEstado; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-medium ring-1 ring-inset ${ESTADO[tono].caja}`}
    >
      <span aria-hidden="true" className={`h-2 w-2 rounded-full ${ESTADO[tono].punto}`} />
      {children}
    </span>
  );
}

export function Categoria({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-slate-400 bg-white px-2.5 py-0.5 text-sm font-medium text-slate-800">
      {children}
    </span>
  );
}

const ALERTA = {
  critica: "bg-red-700 text-white",
  atencion: "bg-amber-300 text-amber-950 ring-1 ring-inset ring-amber-500",
} as const;

export type NivelAlerta = keyof typeof ALERTA;

export function Alerta({ nivel, children }: { nivel: NivelAlerta; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-semibold ${ALERTA[nivel]}`}>
      <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4 shrink-0" fill="currentColor">
        <path d="M10 2 1 18h18L10 2Zm-1 6h2v5H9V8Zm0 6h2v2H9v-2Z" />
      </svg>
      {children}
    </span>
  );
}

export function Progreso({ recibidos, total }: { recibidos: number; total: number }) {
  const completo = total > 0 && recibidos === total;
  const porcentaje = total === 0 ? 0 : Math.round((recibidos / total) * 100);
  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden="true" className="block h-2 w-16 overflow-hidden rounded-full bg-slate-300">
        <span
          className={`block h-full ${completo ? "bg-green-600" : "bg-blue-600"}`}
          style={{ width: `${porcentaje}%` }}
        />
      </span>
      <span className={`text-sm font-semibold ${completo ? "text-green-800" : "text-slate-800"}`}>
        {recibidos}/{total}
      </span>
    </span>
  );
}
