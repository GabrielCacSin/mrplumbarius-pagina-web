import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatearFecha } from "@/lib/domain/fechas";
import { ESTADOS_OBRA } from "@/lib/enums";
import { ETIQUETAS_ESTADO_OBRA, ETIQUETAS_TIPO_OBRA } from "@/lib/etiquetas";
import { BOTON_SECUNDARIO, TARJETA, TITULO } from "../../_components/estilos";
import { Etiqueta } from "../../_components/etiqueta";
import { cambiarEstadoObraAction } from "../actions";

export default async function ObraFichaPage(props: PageProps<"/dashboard/obras/[id]">) {
  const { id } = await props.params;
  const obra = await prisma.obra.findUnique({
    where: { id },
    include: { cliente: { select: { id: true, nombre: true } } },
  });
  if (!obra) notFound();

  const datos: [string, string][] = [
    ["Dirección", obra.direccion ?? "—"],
    ["Localidad", obra.localidad ?? "—"],
    ["Inicio", obra.fechaInicio ? formatearFecha(obra.fechaInicio) : "—"],
    ["Fin", obra.fechaFin ? formatearFecha(obra.fechaFin) : "—"],
    ["Notas", obra.notas ?? "—"],
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className={TITULO}>{obra.nombre}</h1>
          <p className="text-sm text-slate-600">
            Cliente:{" "}
            <Link href={`/dashboard/clientes/${obra.cliente.id}`} className="font-medium hover:underline">
              {obra.cliente.nombre}
            </Link>
          </p>
          <div className="flex gap-2">
            <Etiqueta>{ETIQUETAS_TIPO_OBRA[obra.tipo]}</Etiqueta>
            <Etiqueta tono="azul">{ETIQUETAS_ESTADO_OBRA[obra.estado]}</Etiqueta>
          </div>
        </div>
        <Link href={`/dashboard/obras/${obra.id}/editar`} className={BOTON_SECUNDARIO}>
          Editar
        </Link>
      </div>

      <dl className={`${TARJETA} grid gap-3 sm:grid-cols-2`}>
        {datos.map(([etiqueta, valor]) => (
          <div key={etiqueta}>
            <dt className="text-xs uppercase tracking-wide text-slate-500">{etiqueta}</dt>
            <dd className="whitespace-pre-line text-sm text-slate-900">{valor}</dd>
          </div>
        ))}
      </dl>

      <form action={cambiarEstadoObraAction.bind(null, obra.id)} className="flex flex-wrap items-end gap-2">
        <div className="space-y-1">
          <label htmlFor="estado" className="text-sm font-medium text-slate-700">
            Cambiar estado
          </label>
          <select
            id="estado"
            name="estado"
            defaultValue={obra.estado}
            className="block rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            {ESTADOS_OBRA.map((e) => (
              <option key={e} value={e}>
                {ETIQUETAS_ESTADO_OBRA[e]}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className={BOTON_SECUNDARIO}>
          Guardar estado
        </button>
      </form>
    </div>
  );
}
