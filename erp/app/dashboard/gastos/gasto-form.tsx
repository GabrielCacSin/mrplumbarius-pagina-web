"use client";

import { useActionState, useState } from "react";
import { calcularTotales, eurosACentimos, formatearEuros } from "@/lib/domain/dinero";
import { CATEGORIAS_GASTO, TIPOS_DOCUMENTO_GASTO } from "@/lib/enums";
import { ETIQUETAS_CATEGORIA_GASTO, ETIQUETAS_TIPO_DOCUMENTO_GASTO } from "@/lib/etiquetas";
import { Campo } from "../_components/campo";
import { BOTON_PRIMARIO, INPUT } from "../_components/estilos";
import type { EstadoForm } from "../_components/estado-form";

export function GastoForm({
  accion,
  textoBoton,
  obras,
  proveedores,
  inicial,
}: {
  accion: (estado: EstadoForm, formData: FormData) => Promise<EstadoForm>;
  textoBoton: string;
  obras: { id: string; etiqueta: string }[];
  proveedores: { id: string; nombre: string }[];
  inicial?: Record<string, string>;
}) {
  const [estado, formAction, pendiente] = useActionState(accion, {});
  const valor = (campo: string) => estado.valores?.[campo] ?? inicial?.[campo] ?? "";

  // React 19 resetea el formulario tras cada acción: campos no controlados y <form> remontado con key.
  // El estado local solo alimenta la vista previa del total.
  const [base, setBase] = useState(valor("base"));
  const [iva, setIva] = useState(valor("ivaPorcentaje") || "21");

  const centimos = eurosACentimos(base);
  const totales = centimos !== null ? calcularTotales(centimos, Number(iva)) : null;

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

      <Campo etiqueta="Proveedor (opcional)" nombre="proveedorId" errores={estado.errores?.proveedorId}>
        <select id="proveedorId" name="proveedorId" defaultValue={valor("proveedorId")} className={INPUT}>
          <option value="">Sin proveedor</option>
          {proveedores.map((proveedor) => (
            <option key={proveedor.id} value={proveedor.id}>
              {proveedor.nombre}
            </option>
          ))}
        </select>
      </Campo>

      <Campo etiqueta="Concepto" nombre="concepto" errores={estado.errores?.concepto}>
        <input id="concepto" name="concepto" defaultValue={valor("concepto")} className={INPUT} />
      </Campo>

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Categoría" nombre="categoria" errores={estado.errores?.categoria}>
          <select id="categoria" name="categoria" defaultValue={valor("categoria") || "MATERIAL"} className={INPUT}>
            {CATEGORIAS_GASTO.map((categoria) => (
              <option key={categoria} value={categoria}>
                {ETIQUETAS_CATEGORIA_GASTO[categoria]}
              </option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Fecha" nombre="fecha" errores={estado.errores?.fecha}>
          <input id="fecha" name="fecha" type="date" defaultValue={valor("fecha")} className={INPUT} />
        </Campo>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Tipo de documento" nombre="tipoDocumento" errores={estado.errores?.tipoDocumento}>
          <select
            id="tipoDocumento"
            name="tipoDocumento"
            defaultValue={valor("tipoDocumento") || "ALBARAN"}
            className={INPUT}
          >
            {TIPOS_DOCUMENTO_GASTO.map((tipo) => (
              <option key={tipo} value={tipo}>
                {ETIQUETAS_TIPO_DOCUMENTO_GASTO[tipo]}
              </option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Número de documento (opcional)" nombre="referenciaDocumento" errores={estado.errores?.referenciaDocumento}>
          <input
            id="referenciaDocumento"
            name="referenciaDocumento"
            defaultValue={valor("referenciaDocumento")}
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
            <option value="4">4 %</option>
            <option value="0">0 %</option>
          </select>
        </Campo>
      </div>

      {totales && (
        <p className="rounded-md bg-slate-100 p-3 text-sm text-slate-800">
          IVA {formatearEuros(totales.ivaCentimos)} · <strong>Total {formatearEuros(totales.totalCentimos)}</strong>
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Vencimiento del pago (opcional)" nombre="vencimientoPago" errores={estado.errores?.vencimientoPago}>
          <input
            id="vencimientoPago"
            name="vencimientoPago"
            type="date"
            defaultValue={valor("vencimientoPago")}
            className={INPUT}
          />
        </Campo>
        <Campo etiqueta="Pagado el (opcional)" nombre="fechaPago" errores={estado.errores?.fechaPago}>
          <input id="fechaPago" name="fechaPago" type="date" defaultValue={valor("fechaPago")} className={INPUT} />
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
