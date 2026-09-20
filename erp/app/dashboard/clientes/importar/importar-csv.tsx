"use client";

import { useActionState } from "react";
import { BOTON_PRIMARIO, BOTON_SECUNDARIO, INPUT } from "../../_components/estilos";
import { Etiqueta } from "../../_components/etiqueta";
import {
  confirmarImportacionAction,
  previsualizarImportacionAction,
  type EstadoImportacion,
} from "./actions";

export function ImportarCsv() {
  const [previa, accionPrevia, cargando] = useActionState<EstadoImportacion, FormData>(
    previsualizarImportacionAction,
    {},
  );
  const [confirmacion, accionConfirmar, confirmando] = useActionState<EstadoImportacion, FormData>(
    confirmarImportacionAction,
    {},
  );

  const vista = previa.vista;
  const nuevas = vista?.filas.filter((f) => f.estado === "nueva").length ?? 0;
  const duplicadas = vista ? vista.filas.length - nuevas : 0;

  return (
    <div className="space-y-6">
      <form action={accionPrevia} className="max-w-xl space-y-3">
        <div className="space-y-1">
          <label htmlFor="archivo" className="text-sm font-medium text-slate-700">
            Archivo CSV
          </label>
          <input id="archivo" name="archivo" type="file" accept=".csv,text/csv" className={INPUT} />
          <p className="text-xs text-slate-500">
            En Excel: Archivo → Guardar como → CSV. Columnas reconocidas: nombre (o cliente, razón social),
            teléfono, email, dirección y localidad.
          </p>
        </div>
        {previa.error && <p className="text-sm text-red-600">{previa.error}</p>}
        <button type="submit" disabled={cargando} className={BOTON_SECUNDARIO}>
          Ver vista previa
        </button>
      </form>

      {vista && (
        <section aria-label="Vista previa" className="space-y-3">
          <p className="text-sm text-slate-700">
            <strong>{nuevas}</strong> nuevos · <strong>{duplicadas}</strong> duplicados ·{" "}
            <strong>{vista.invalidas.length}</strong> no válidos
          </p>
          {vista.cabecerasNoReconocidas.length > 0 && (
            <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
              Columnas ignoradas: {vista.cabecerasNoReconocidas.join(", ")}.
            </p>
          )}

          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2">Línea</th>
                  <th className="px-3 py-2">Nombre</th>
                  <th className="px-3 py-2">Teléfono</th>
                  <th className="px-3 py-2">Email</th>
                  <th className="px-3 py-2">Resultado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vista.filas.map((fila) => (
                  <tr key={fila.numeroLinea}>
                    <td className="px-3 py-2 text-slate-500">{fila.numeroLinea}</td>
                    <td className="px-3 py-2">{fila.datos.nombre}</td>
                    <td className="px-3 py-2">{fila.datos.telefono ?? "—"}</td>
                    <td className="px-3 py-2">{fila.datos.email ?? "—"}</td>
                    <td className="px-3 py-2">
                      {fila.estado === "nueva" ? (
                        <Etiqueta tono="verde">Nueva</Etiqueta>
                      ) : (
                        <span>
                          <Etiqueta tono="ambar">Duplicada</Etiqueta>{" "}
                          <span className="text-xs text-slate-500">{fila.motivo}</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {vista.invalidas.map((fila) => (
                  <tr key={`invalida-${fila.numeroLinea}`}>
                    <td className="px-3 py-2 text-slate-500">{fila.numeroLinea}</td>
                    <td className="px-3 py-2 text-slate-400" colSpan={3}>
                      —
                    </td>
                    <td className="px-3 py-2">
                      <Etiqueta tono="rojo">No válida</Etiqueta>{" "}
                      <span className="text-xs text-slate-500">{fila.motivo}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form action={accionConfirmar} className="space-y-2">
            <input type="hidden" name="payload" value={vista.payload} />
            {confirmacion.error && <p className="text-sm text-red-600">{confirmacion.error}</p>}
            <button type="submit" disabled={confirmando || nuevas === 0} className={BOTON_PRIMARIO}>
              {nuevas === 1 ? "Importar 1 cliente nuevo" : `Importar ${nuevas} clientes nuevos`}
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
