"use client";

import { useActionState } from "react";
import { Campo } from "../_components/campo";
import { BOTON_PRIMARIO, INPUT } from "../_components/estilos";
import type { EstadoForm } from "../_components/estado-form";

export function CobroForm({
  accion,
  textoBoton,
  obras,
  presupuestos,
  inicial,
}: {
  accion: (estado: EstadoForm, formData: FormData) => Promise<EstadoForm>;
  textoBoton: string;
  obras: { id: string; etiqueta: string }[];
  presupuestos: { id: string; etiqueta: string }[];
  inicial?: Record<string, string>;
}) {
  const [estado, formAction, pendiente] = useActionState(accion, {});
  const valor = (campo: string) => estado.valores?.[campo] ?? inicial?.[campo] ?? "";

  return (
    <form key={JSON.stringify(estado.valores ?? {})} action={formAction} className="max-w-xl space-y-4">
      {estado.error && <p className="text-sm font-medium text-red-700">{estado.error}</p>}
      <input type="hidden" name="volverA" defaultValue={valor("volverA")} />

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

      <Campo etiqueta="Presupuesto (opcional)" nombre="presupuestoId" errores={estado.errores?.presupuestoId}>
        <select id="presupuestoId" name="presupuestoId" defaultValue={valor("presupuestoId")} className={INPUT}>
          <option value="">Sin presupuesto</option>
          {presupuestos.map((presupuesto) => (
            <option key={presupuesto.id} value={presupuesto.id}>
              {presupuesto.etiqueta}
            </option>
          ))}
        </select>
      </Campo>

      <Campo etiqueta="Concepto" nombre="concepto" errores={estado.errores?.concepto}>
        <input
          id="concepto"
          name="concepto"
          placeholder="Ej.: Entrada 50 %"
          defaultValue={valor("concepto")}
          className={INPUT}
        />
      </Campo>

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Importe con IVA (€)" nombre="importe" errores={estado.errores?.importe}>
          <input id="importe" name="importe" inputMode="decimal" defaultValue={valor("importe")} className={INPUT} />
        </Campo>
        <Campo etiqueta="Vencimiento" nombre="fechaVencimiento" errores={estado.errores?.fechaVencimiento}>
          <input
            id="fechaVencimiento"
            name="fechaVencimiento"
            type="date"
            defaultValue={valor("fechaVencimiento")}
            className={INPUT}
          />
        </Campo>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Cobrado el (opcional)" nombre="fechaCobro" errores={estado.errores?.fechaCobro}>
          <input id="fechaCobro" name="fechaCobro" type="date" defaultValue={valor("fechaCobro")} className={INPUT} />
        </Campo>
        <Campo etiqueta="Nº de factura (opcional)" nombre="referenciaFactura" errores={estado.errores?.referenciaFactura}>
          <input
            id="referenciaFactura"
            name="referenciaFactura"
            defaultValue={valor("referenciaFactura")}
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
