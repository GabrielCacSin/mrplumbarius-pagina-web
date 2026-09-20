"use client";

import { useActionState, useState } from "react";
import { calcularTotales, eurosACentimos, formatearEuros } from "@/lib/domain/dinero";
import { Campo } from "../_components/campo";
import { BOTON_PRIMARIO, INPUT } from "../_components/estilos";
import type { EstadoForm } from "../_components/estado-form";

export function PresupuestoForm({
  accion,
  textoBoton,
  obras,
  inicial,
}: {
  accion: (estado: EstadoForm, formData: FormData) => Promise<EstadoForm>;
  textoBoton: string;
  obras: { id: string; etiqueta: string }[];
  inicial?: Record<string, string>;
}) {
  const [estado, formAction, pendiente] = useActionState(accion, {});
  const valor = (campo: string) => estado.valores?.[campo] ?? inicial?.[campo] ?? "";

  // React 19 resetea el formulario tras cada acción: los campos son no controlados y el <form> se
  // remonta (key) con los valores enviados. El estado solo alimenta la vista previa del total.
  const [base, setBase] = useState(valor("base"));
  const [iva, setIva] = useState(valor("ivaPorcentaje") || "21");

  const centimos = eurosACentimos(base);
  const totales = centimos !== null && centimos > 0 ? calcularTotales(centimos, Number(iva)) : null;

  return (
    <form key={JSON.stringify(estado.valores ?? {})} action={formAction} className="max-w-xl space-y-4">
      {estado.error && <p className="text-sm font-medium text-red-700">{estado.error}</p>}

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

      <Campo etiqueta="Referencia (opcional)" nombre="referencia" errores={estado.errores?.referencia}>
        <input id="referencia" name="referencia" defaultValue={valor("referencia")} className={INPUT} />
      </Campo>

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Fecha de emisión" nombre="fechaEmision" errores={estado.errores?.fechaEmision}>
          <input
            id="fechaEmision"
            name="fechaEmision"
            type="date"
            defaultValue={valor("fechaEmision")}
            className={INPUT}
          />
        </Campo>
        <Campo etiqueta="Validez (días)" nombre="validezDias" errores={estado.errores?.validezDias}>
          <input
            id="validezDias"
            name="validezDias"
            type="number"
            defaultValue={valor("validezDias") || "30"}
            className={INPUT}
          />
        </Campo>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Base imponible (€)" nombre="base" errores={estado.errores?.base}>
          <input
            id="base"
            name="base"
            inputMode="decimal"
            defaultValue={valor("base")}
            onChange={(e) => setBase(e.target.value)}
            className={INPUT}
          />
        </Campo>
        <Campo etiqueta="IVA" nombre="ivaPorcentaje" errores={estado.errores?.ivaPorcentaje}>
          <select
            id="ivaPorcentaje"
            name="ivaPorcentaje"
            defaultValue={valor("ivaPorcentaje") || "21"}
            onChange={(e) => setIva(e.target.value)}
            className={INPUT}
          >
            <option value="21">21 %</option>
            <option value="10">10 %</option>
          </select>
        </Campo>
      </div>

      <label className="flex items-start gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          name="justificanteIva10"
          defaultChecked={valor("justificanteIva10") === "on"}
          className="mt-1"
        />
        El cliente aporta contrato o certificado de autopromoción (necesario para el IVA del 10 %)
      </label>

      {totales && (
        <p className="rounded-md bg-slate-50 p-3 text-sm text-slate-700">
          IVA {formatearEuros(totales.ivaCentimos)} · <strong>Total {formatearEuros(totales.totalCentimos)}</strong>
        </p>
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
