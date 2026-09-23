"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Campo } from "../_components/campo";
import { BOTON_PRIMARIO, BOTON_SECUNDARIO, INPUT } from "../_components/estilos";
import type { EstadoProveedorForm } from "./actions";

const TEXTO_MOTIVO: Record<string, string> = {
  telefono: "mismo teléfono",
  email: "mismo email",
  nombre: "mismo nombre",
};

export function ProveedorForm({
  accion,
  textoBoton,
  inicial,
}: {
  accion: (estado: EstadoProveedorForm, formData: FormData) => Promise<EstadoProveedorForm>;
  textoBoton: string;
  inicial?: Record<string, string>;
}) {
  const [estado, formAction, pendiente] = useActionState(accion, {});
  const valor = (campo: string) => estado.valores?.[campo] ?? inicial?.[campo] ?? "";

  return (
    <form key={JSON.stringify(estado.valores ?? {})} action={formAction} className="max-w-xl space-y-4">
      {estado.error && <p className="text-sm font-medium text-red-700">{estado.error}</p>}

      <Campo etiqueta="Nombre" nombre="nombre" errores={estado.errores?.nombre}>
        <input id="nombre" name="nombre" defaultValue={valor("nombre")} className={INPUT} />
      </Campo>

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Teléfono" nombre="telefono" errores={estado.errores?.telefono}>
          <input id="telefono" name="telefono" type="tel" defaultValue={valor("telefono")} className={INPUT} />
        </Campo>
        <Campo etiqueta="Email" nombre="email" errores={estado.errores?.email}>
          <input id="email" name="email" type="text" defaultValue={valor("email")} className={INPUT} />
        </Campo>
      </div>

      <Campo etiqueta="Notas" nombre="notas" errores={estado.errores?.notas}>
        <textarea id="notas" name="notas" rows={3} defaultValue={valor("notas")} className={INPUT} />
      </Campo>

      {estado.duplicados && (
        <div className="space-y-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm">
          <p className="font-medium text-amber-900">Puede que este proveedor ya exista:</p>
          <ul className="list-disc space-y-1 pl-5 text-amber-900">
            {estado.duplicados.map((d) => (
              <li key={d.id}>
                <Link href={`/dashboard/proveedores/${d.id}`} className="font-medium underline">
                  {d.nombre}
                </Link>{" "}
                ({d.motivos.map((m) => TEXTO_MOTIVO[m]).join(", ")})
              </li>
            ))}
          </ul>
          <button type="submit" name="confirmarDuplicado" value="on" className={BOTON_SECUNDARIO}>
            Crear igualmente
          </button>
        </div>
      )}

      <button type="submit" disabled={pendiente} className={BOTON_PRIMARIO}>
        {textoBoton}
      </button>
    </form>
  );
}
