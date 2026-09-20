"use client";

import { useActionState } from "react";
import { TIPOS_CADUCIDAD } from "@/lib/enums";
import { ETIQUETAS_TIPO_CADUCIDAD } from "@/lib/etiquetas";
import { Campo } from "../_components/campo";
import { BOTON_PRIMARIO, INPUT } from "../_components/estilos";
import type { EstadoForm } from "../_components/estado-form";

export function CaducidadForm({
  accion,
  textoBoton,
  inicial,
}: {
  accion: (estado: EstadoForm, formData: FormData) => Promise<EstadoForm>;
  textoBoton: string;
  inicial?: Record<string, string>;
}) {
  const [estado, formAction, pendiente] = useActionState(accion, {});
  const valor = (campo: string) => estado.valores?.[campo] ?? inicial?.[campo] ?? "";

  return (
    <form key={JSON.stringify(estado.valores ?? {})} action={formAction} className="max-w-xl space-y-4">
      {estado.error && <p className="text-sm font-medium text-red-700">{estado.error}</p>}

      <Campo etiqueta="Tipo" nombre="tipo" errores={estado.errores?.tipo}>
        <select id="tipo" name="tipo" defaultValue={valor("tipo") || "OTRO"} className={INPUT}>
          {TIPOS_CADUCIDAD.map((tipo) => (
            <option key={tipo} value={tipo}>
              {ETIQUETAS_TIPO_CADUCIDAD[tipo]}
            </option>
          ))}
        </select>
      </Campo>

      <Campo etiqueta="Título" nombre="titulo" errores={estado.errores?.titulo}>
        <input
          id="titulo"
          name="titulo"
          placeholder="Ej.: Seguro RC — Pablo"
          defaultValue={valor("titulo")}
          className={INPUT}
        />
      </Campo>

      <Campo etiqueta="Responsable (opcional)" nombre="responsable" errores={estado.errores?.responsable}>
        <input id="responsable" name="responsable" defaultValue={valor("responsable")} className={INPUT} />
      </Campo>

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Fecha de vencimiento" nombre="fechaVencimiento" errores={estado.errores?.fechaVencimiento}>
          <input
            id="fechaVencimiento"
            name="fechaVencimiento"
            type="date"
            defaultValue={valor("fechaVencimiento")}
            className={INPUT}
          />
        </Campo>
        <Campo etiqueta="Avisar con (días)" nombre="avisoDias" errores={estado.errores?.avisoDias}>
          <input
            id="avisoDias"
            name="avisoDias"
            type="number"
            defaultValue={valor("avisoDias") || "30"}
            className={INPUT}
          />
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
