"use client";

import { useActionState } from "react";
import { ESTADOS_EXPEDIENTE, TIPOS_INSTALACION } from "@/lib/enums";
import { ETIQUETAS_ESTADO_EXPEDIENTE, ETIQUETAS_TIPO_INSTALACION } from "@/lib/etiquetas";
import { Campo } from "../_components/campo";
import { BOTON_PRIMARIO, INPUT } from "../_components/estilos";
import type { EstadoForm } from "../_components/estado-form";

export function ExpedienteForm({
  modo,
  accion,
  textoBoton,
  obras = [],
  inicial,
}: {
  modo: "crear" | "editar";
  accion: (estado: EstadoForm, formData: FormData) => Promise<EstadoForm>;
  textoBoton: string;
  obras?: { id: string; etiqueta: string }[];
  inicial?: Record<string, string>;
}) {
  const [estado, formAction, pendiente] = useActionState(accion, {});
  const valor = (campo: string) => estado.valores?.[campo] ?? inicial?.[campo] ?? "";

  return (
    <form key={JSON.stringify(estado.valores ?? {})} action={formAction} className="max-w-xl space-y-4">
      {estado.error && <p className="text-sm font-medium text-red-700">{estado.error}</p>}

      {modo === "crear" && (
        <Campo etiqueta="Obra" nombre="obraId" errores={estado.errores?.obraId}>
          <select id="obraId" name="obraId" defaultValue={valor("obraId")} className={INPUT}>
            <option value="">Elige una obra…</option>
            {obras.map((obra) => (
              <option key={obra.id} value={obra.id}>
                {obra.etiqueta}
              </option>
            ))}
          </select>
        </Campo>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Tipo de instalación" nombre="tipoInstalacion" errores={estado.errores?.tipoInstalacion}>
          <select
            id="tipoInstalacion"
            name="tipoInstalacion"
            defaultValue={valor("tipoInstalacion") || "GAS"}
            className={INPUT}
          >
            {TIPOS_INSTALACION.map((tipo) => (
              <option key={tipo} value={tipo}>
                {ETIQUETAS_TIPO_INSTALACION[tipo]}
              </option>
            ))}
          </select>
        </Campo>

        {modo === "editar" && (
          <Campo etiqueta="Estado" nombre="estado" errores={estado.errores?.estado}>
            <select id="estado" name="estado" defaultValue={valor("estado") || "ABIERTO"} className={INPUT}>
              {ESTADOS_EXPEDIENTE.map((e) => (
                <option key={e} value={e}>
                  {ETIQUETAS_ESTADO_EXPEDIENTE[e]}
                </option>
              ))}
            </select>
          </Campo>
        )}
      </div>

      <Campo etiqueta="Asociación (opcional)" nombre="asociacion" errores={estado.errores?.asociacion}>
        <input id="asociacion" name="asociacion" defaultValue={valor("asociacion")} className={INPUT} />
      </Campo>

      {modo === "crear" && (
        <label className="flex items-start gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            name="esCampana"
            defaultChecked={valor("esCampana") === "on"}
            className="mt-1"
          />
          Es una campaña (además exige el justificante bancario)
        </label>
      )}

      <Campo etiqueta="Notas" nombre="notas" errores={estado.errores?.notas}>
        <textarea id="notas" name="notas" rows={3} defaultValue={valor("notas")} className={INPUT} />
      </Campo>

      <button type="submit" disabled={pendiente} className={BOTON_PRIMARIO}>
        {textoBoton}
      </button>
    </form>
  );
}
