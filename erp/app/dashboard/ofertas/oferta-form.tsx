"use client";

import { useActionState } from "react";
import { Campo } from "../_components/campo";
import { BOTON_PRIMARIO, INPUT } from "../_components/estilos";
import type { EstadoForm } from "../_components/estado-form";

export function OfertaForm({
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

      <Campo etiqueta="Proveedor" nombre="proveedorId" errores={estado.errores?.proveedorId}>
        <select id="proveedorId" name="proveedorId" defaultValue={valor("proveedorId")} className={INPUT}>
          <option value="">Elige un proveedor…</option>
          {proveedores.map((proveedor) => (
            <option key={proveedor.id} value={proveedor.id}>
              {proveedor.nombre}
            </option>
          ))}
        </select>
      </Campo>

      <Campo etiqueta="Qué se pide" nombre="descripcion" errores={estado.errores?.descripcion}>
        <input
          id="descripcion"
          name="descripcion"
          placeholder="Ej.: Calderas para 3 viviendas"
          defaultValue={valor("descripcion")}
          className={INPUT}
        />
      </Campo>

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Fecha de solicitud" nombre="fechaSolicitud" errores={estado.errores?.fechaSolicitud}>
          <input
            id="fechaSolicitud"
            name="fechaSolicitud"
            type="date"
            defaultValue={valor("fechaSolicitud")}
            className={INPUT}
          />
        </Campo>
        <Campo etiqueta="Referencia de la oferta (opcional)" nombre="referencia" errores={estado.errores?.referencia}>
          <input id="referencia" name="referencia" defaultValue={valor("referencia")} className={INPUT} />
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
