"use client";

import { useActionState } from "react";
import { ESTADOS_OBRA, TIPOS_OBRA } from "@/lib/enums";
import { ETIQUETAS_ESTADO_OBRA, ETIQUETAS_TIPO_OBRA } from "@/lib/etiquetas";
import { Campo } from "../_components/campo";
import { BOTON_PRIMARIO, INPUT } from "../_components/estilos";
import type { EstadoForm } from "../_components/estado-form";

export function ObraForm({
  accion,
  textoBoton,
  clientes,
  inicial,
}: {
  accion: (estado: EstadoForm, formData: FormData) => Promise<EstadoForm>;
  textoBoton: string;
  clientes: { id: string; nombre: string }[];
  inicial?: Record<string, string>;
}) {
  const [estado, formAction, pendiente] = useActionState(accion, {});
  const valor = (campo: string) => estado.valores?.[campo] ?? inicial?.[campo] ?? "";

  return (
    <form key={JSON.stringify(estado.valores ?? {})} action={formAction} className="max-w-xl space-y-4">
      {estado.error && <p className="text-sm font-medium text-red-700">{estado.error}</p>}

      <Campo etiqueta="Cliente" nombre="clienteId" errores={estado.errores?.clienteId}>
        <select id="clienteId" name="clienteId" defaultValue={valor("clienteId")} className={INPUT}>
          <option value="">Elige un cliente…</option>
          {clientes.map((cliente) => (
            <option key={cliente.id} value={cliente.id}>
              {cliente.nombre}
            </option>
          ))}
        </select>
      </Campo>

      <Campo etiqueta="Nombre de la obra" nombre="nombre" errores={estado.errores?.nombre}>
        <input id="nombre" name="nombre" defaultValue={valor("nombre")} className={INPUT} />
      </Campo>

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Tipo" nombre="tipo" errores={estado.errores?.tipo}>
          <select id="tipo" name="tipo" defaultValue={valor("tipo") || "OTRO"} className={INPUT}>
            {TIPOS_OBRA.map((tipo) => (
              <option key={tipo} value={tipo}>
                {ETIQUETAS_TIPO_OBRA[tipo]}
              </option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Estado" nombre="estado" errores={estado.errores?.estado}>
          <select id="estado" name="estado" defaultValue={valor("estado") || "PRESUPUESTANDO"} className={INPUT}>
            {ESTADOS_OBRA.map((e) => (
              <option key={e} value={e}>
                {ETIQUETAS_ESTADO_OBRA[e]}
              </option>
            ))}
          </select>
        </Campo>
      </div>

      <Campo etiqueta="Dirección de la obra" nombre="direccion" errores={estado.errores?.direccion}>
        <input id="direccion" name="direccion" defaultValue={valor("direccion")} className={INPUT} />
      </Campo>

      <Campo etiqueta="Localidad" nombre="localidad" errores={estado.errores?.localidad}>
        <input id="localidad" name="localidad" defaultValue={valor("localidad")} className={INPUT} />
      </Campo>

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Fecha de inicio" nombre="fechaInicio" errores={estado.errores?.fechaInicio}>
          <input id="fechaInicio" name="fechaInicio" type="date" defaultValue={valor("fechaInicio")} className={INPUT} />
        </Campo>
        <Campo etiqueta="Fecha de fin" nombre="fechaFin" errores={estado.errores?.fechaFin}>
          <input id="fechaFin" name="fechaFin" type="date" defaultValue={valor("fechaFin")} className={INPUT} />
        </Campo>
      </div>

      <Campo etiqueta="Notas" nombre="notas" errores={estado.errores?.notas}>
        <textarea id="notas" name="notas" rows={3} defaultValue={valor("notas")} className={INPUT} />
      </Campo>

      <button type="submit" disabled={pendiente} className={BOTON_PRIMARIO}>
        {textoBoton}
      </button>
    </form>
  );
}
