import type { ReactNode } from "react";

export function Campo({
  etiqueta,
  nombre,
  errores,
  children,
}: {
  etiqueta: string;
  nombre: string;
  errores?: string[];
  children: ReactNode;
}) {
  return (
    <div className="space-y-1">
      <label htmlFor={nombre} className="text-sm font-medium text-slate-700">
        {etiqueta}
      </label>
      {children}
      {errores?.map((mensaje) => (
        <p key={mensaje} className="text-sm text-red-600">
          {mensaje}
        </p>
      ))}
    </div>
  );
}
