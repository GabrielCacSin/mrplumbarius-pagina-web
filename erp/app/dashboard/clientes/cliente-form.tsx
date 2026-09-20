"use client";

import Link from "next/link";
import { useActionState } from "react";
import { TIPOS_CLIENTE } from "@/lib/enums";
import { ETIQUETAS_TIPO_CLIENTE } from "@/lib/etiquetas";
import { Campo } from "../_components/campo";
import { BOTON_PRIMARIO, BOTON_SECUNDARIO, INPUT } from "../_components/estilos";
import type { EstadoClienteForm } from "./actions";

const TEXTO_MOTIVO: Record<string, string> = {
  telefono: "mismo teléfono",
  email: "mismo email",
  nombre: "mismo nombre",
};

export function ClienteForm({
  accion,
  textoBoton,
  inicial,
}: {
  accion: (estado: EstadoClienteForm, formData: FormData) => Promise<EstadoClienteForm>;
  textoBoton: string;
  inicial?: Record<string, string>;
}) {
  const [estado, formAction, pendiente] = useActionState(accion, {});
  const valor = (campo: string) => estado.valores?.[campo] ?? inicial?.[campo] ?? "";

  return (
    <form key={JSON.stringify(estado.valores ?? {})} action={formAction} className="max-w-xl space-y-4">
      {estado.error && <p className="text-sm font-medium text-red-700">{estado.error}</p>}

      <Campo etiqueta="Tipo de cliente" nombre="tipo" errores={estado.errores?.tipo}>
        <select id="tipo" name="tipo" defaultValue={valor("tipo") || "PARTICULAR"} className={INPUT}>
          {TIPOS_CLIENTE.map((tipo) => (
            <option key={tipo} value={tipo}>
              {ETIQUETAS_TIPO_CLIENTE[tipo]}
            </option>
          ))}
        </select>
      </Campo>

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

      <Campo etiqueta="Dirección" nombre="direccion" errores={estado.errores?.direccion}>
        <input id="direccion" name="direccion" defaultValue={valor("direccion")} className={INPUT} />
      </Campo>

      <Campo etiqueta="Localidad" nombre="localidad" errores={estado.errores?.localidad}>
        <input id="localidad" name="localidad" defaultValue={valor("localidad")} className={INPUT} />
      </Campo>

      <Campo etiqueta="Notas" nombre="notas" errores={estado.errores?.notas}>
        <textarea id="notas" name="notas" rows={3} defaultValue={valor("notas")} className={INPUT} />
      </Campo>

      {estado.duplicados && (
        <div className="space-y-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm">
          <p className="font-medium text-amber-900">Puede que este cliente ya exista:</p>
          <ul className="list-disc space-y-1 pl-5 text-amber-900">
            {estado.duplicados.map((d) => (
              <li key={d.id}>
                <Link href={`/dashboard/clientes/${d.id}`} className="font-medium underline">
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
