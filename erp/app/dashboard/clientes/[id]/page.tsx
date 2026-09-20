import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { ETIQUETAS_TIPO_CLIENTE, ETIQUETAS_TIPO_OBRA } from "@/lib/etiquetas";
import { BOTON_PRIMARIO, BOTON_SECUNDARIO, TARJETA, TITULO } from "../../_components/estilos";
import { Categoria, Estado } from "../../_components/etiqueta";
import { EstadoObraEtiqueta } from "../../_components/estados";
import { cambiarActivoClienteAction } from "../actions";

export default async function ClienteFichaPage(props: PageProps<"/dashboard/clientes/[id]">) {
  const { id } = await props.params;
  const cliente = await prisma.cliente.findUnique({
    where: { id },
    include: { obras: { orderBy: { createdAt: "desc" } } },
  });
  if (!cliente) notFound();

  const datos: [string, string | null][] = [
    ["Teléfono", cliente.telefono],
    ["Email", cliente.email],
    ["Dirección", cliente.direccion],
    ["Localidad", cliente.localidad],
    ["Notas", cliente.notas],
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className={TITULO}>{cliente.nombre}</h1>
          <div className="flex gap-2">
            <Categoria>{ETIQUETAS_TIPO_CLIENTE[cliente.tipo]}</Categoria>
            {!cliente.activo && <Estado tono="gris">Archivado</Estado>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/dashboard/clientes/${cliente.id}/editar`} className={BOTON_SECUNDARIO}>
            Editar
          </Link>
          <form action={cambiarActivoClienteAction.bind(null, cliente.id, !cliente.activo)}>
            <button type="submit" className={BOTON_SECUNDARIO}>
              {cliente.activo ? "Archivar" : "Reactivar"}
            </button>
          </form>
        </div>
      </div>

      <dl className={`${TARJETA} grid gap-3 sm:grid-cols-2`}>
        {datos.map(([etiqueta, valor]) => (
          <div key={etiqueta}>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">{etiqueta}</dt>
            <dd className="whitespace-pre-line text-base text-slate-900">{valor || "—"}</dd>
          </div>
        ))}
      </dl>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900">Obras</h2>
          <Link href={`/dashboard/obras/nueva?clienteId=${cliente.id}`} className={BOTON_PRIMARIO}>
            Nueva obra
          </Link>
        </div>
        {cliente.obras.length === 0 ? (
          <p className="text-base text-slate-700">Este cliente todavía no tiene obras.</p>
        ) : (
          <ul className="space-y-2">
            {cliente.obras.map((obra) => (
              <li key={obra.id} className={`${TARJETA} flex flex-wrap items-center justify-between gap-2`}>
                <Link href={`/dashboard/obras/${obra.id}`} className="text-lg font-semibold text-slate-900 hover:underline">
                  {obra.nombre}
                </Link>
                <div className="flex flex-wrap items-center gap-2">
                  <EstadoObraEtiqueta estado={obra.estado} />
                  <Categoria>{ETIQUETAS_TIPO_OBRA[obra.tipo]}</Categoria>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
