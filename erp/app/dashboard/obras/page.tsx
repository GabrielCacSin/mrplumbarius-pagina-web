import Link from "next/link";
import { prisma } from "@/lib/db";
import { ESTADOS_OBRA } from "@/lib/enums";
import { ETIQUETAS_ESTADO_OBRA, ETIQUETAS_TIPO_OBRA } from "@/lib/etiquetas";
import { BOTON_PRIMARIO, TARJETA, TITULO } from "../_components/estilos";
import { Etiqueta } from "../_components/etiqueta";

export default async function ObrasPage(props: PageProps<"/dashboard/obras">) {
  const parametros = await props.searchParams;
  const estado = ESTADOS_OBRA.find((e) => e === parametros.estado);

  const obras = await prisma.obra.findMany({
    where: estado ? { estado } : {},
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { cliente: { select: { id: true, nombre: true } } },
  });

  const filtro = (activo: boolean) =>
    `rounded-full border px-3 py-1 text-sm ${
      activo ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-700"
    }`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={TITULO}>Obras</h1>
        <Link href="/dashboard/obras/nueva" className={BOTON_PRIMARIO}>
          Nueva obra
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href="/dashboard/obras" className={filtro(!estado)}>
          Todas
        </Link>
        {ESTADOS_OBRA.map((e) => (
          <Link key={e} href={`/dashboard/obras?estado=${e}`} className={filtro(estado === e)}>
            {ETIQUETAS_ESTADO_OBRA[e]}
          </Link>
        ))}
      </div>

      {obras.length === 0 ? (
        <p className="text-sm text-slate-500">No hay obras en este estado.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {obras.map((obra) => (
            <li key={obra.id} className={TARJETA}>
              <Link href={`/dashboard/obras/${obra.id}`} className="font-medium text-slate-900 hover:underline">
                {obra.nombre}
              </Link>
              <p className="text-sm text-slate-600">
                <Link href={`/dashboard/clientes/${obra.cliente.id}`} className="hover:underline">
                  {obra.cliente.nombre}
                </Link>
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Etiqueta>{ETIQUETAS_TIPO_OBRA[obra.tipo]}</Etiqueta>
                <Etiqueta tono="azul">{ETIQUETAS_ESTADO_OBRA[obra.estado]}</Etiqueta>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
