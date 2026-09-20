import Link from "next/link";
import { prisma } from "@/lib/db";
import { ESTADOS_OBRA } from "@/lib/enums";
import { ETIQUETAS_ESTADO_OBRA, ETIQUETAS_TIPO_OBRA } from "@/lib/etiquetas";
import { Categoria } from "../_components/etiqueta";
import { EstadoObraEtiqueta } from "../_components/estados";
import { BOTON_PRIMARIO, TARJETA, TEXTO_SECUNDARIO, TITULO, TITULO_TARJETA, chipFiltro } from "../_components/estilos";

export default async function ObrasPage(props: PageProps<"/dashboard/obras">) {
  const parametros = await props.searchParams;
  const estado = ESTADOS_OBRA.find((e) => e === parametros.estado);

  const obras = await prisma.obra.findMany({
    where: estado ? { estado } : {},
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { cliente: { select: { id: true, nombre: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={TITULO}>Obras</h1>
        <Link href="/dashboard/obras/nueva" className={BOTON_PRIMARIO}>
          Nueva obra
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href="/dashboard/obras" className={chipFiltro(!estado)}>
          Todas
        </Link>
        {ESTADOS_OBRA.map((e) => (
          <Link key={e} href={`/dashboard/obras?estado=${e}`} className={chipFiltro(estado === e)}>
            {ETIQUETAS_ESTADO_OBRA[e]}
          </Link>
        ))}
      </div>

      {obras.length === 0 ? (
        <p className={TEXTO_SECUNDARIO}>No hay obras en este estado.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {obras.map((obra) => (
            <li key={obra.id} className={`${TARJETA} space-y-3`}>
              <div>
                <Link href={`/dashboard/obras/${obra.id}`} className={TITULO_TARJETA}>
                  {obra.nombre}
                </Link>
                <p className="text-base text-slate-700">
                  <Link href={`/dashboard/clientes/${obra.cliente.id}`} className="hover:underline">
                    {obra.cliente.nombre}
                  </Link>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <EstadoObraEtiqueta estado={obra.estado} />
                <Categoria>{ETIQUETAS_TIPO_OBRA[obra.tipo]}</Categoria>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
