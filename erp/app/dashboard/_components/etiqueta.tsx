import type { ReactNode } from "react";

const TONOS = {
  gris: "bg-slate-100 text-slate-700",
  azul: "bg-blue-100 text-blue-800",
  verde: "bg-green-100 text-green-800",
  ambar: "bg-amber-100 text-amber-800",
  rojo: "bg-red-100 text-red-800",
} as const;

export type Tono = keyof typeof TONOS;

export function Etiqueta({ tono = "gris", children }: { tono?: Tono; children: ReactNode }) {
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${TONOS[tono]}`}>
      {children}
    </span>
  );
}
