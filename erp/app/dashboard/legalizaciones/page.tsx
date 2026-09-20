import Link from "next/link";
import { prisma } from "@/lib/db";
import { progreso } from "@/lib/domain/expediente";
import { ESTADOS_EXPEDIENTE } from "@/lib/enums";
import { ETIQUETAS_ESTADO_EXPEDIENTE, ETIQUETAS_TIPO_INSTALACION } from "@/lib/etiquetas";
import { BOTON_PRIMARIO, TARJETA, TITULO } from "../_components/estilos";
import { Etiqueta } from "../_components/etiqueta";

export default async function LegalizacionesPage(props: PageProps<"/dashboard/legalizaciones">) {
  const parametros = await props.searchParams;
  const estado = ESTADOS_EXPEDIENTE.find((e) => e === parametros.estado);

  const expedientes = await prisma.expediente.findMany({
    where: estado ? { estado } : {},
    orderBy: { createdAt: "desc" },
    take: 200,
    include: {
      documentos: { select: { recibido: true } },
      obra: { select: { id: true, nombre: true, cliente: { select: { nombre: true } } } },
    },
  });

  const filtro = (activo: boolean) =>
    `rounded-full border px-3 py-1 text-sm ${
      activo ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-700"
    }`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={TITULO}>Legalizaciones</h1>
        <Link href="/dashboard/legalizaciones/nuevo" className={BOTON_PRIMARIO}>
          Nuevo expediente
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href="/dashboard/legalizaciones" className={filtro(!estado)}>
          Todos
        </Link>
        {ESTADOS_EXPEDIENTE.map((e) => (
          <Link key={e} href={`/dashboard/legalizaciones?estado=${e}`} className={filtro(estado === e)}>
            {ETIQUETAS_ESTADO_EXPEDIENTE[e]}
          </Link>
        ))}
      </div>

      {expedientes.length === 0 ? (
        <p className="text-sm text-slate-500">No hay expedientes en este estado.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {expedientes.map((expediente) => {
            const avance = progreso(expediente.documentos);
            return (
              <li key={expediente.id} className={TARJETA}>
                <Link
                  href={`/dashboard/legalizaciones/${expediente.id}`}
                  className="font-medium text-slate-900 hover:underline"
                >
                  {expediente.obra.nombre}
                </Link>
                <p className="text-sm text-slate-600">{expediente.obra.cliente.nombre}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Etiqueta>{ETIQUETAS_TIPO_INSTALACION[expediente.tipoInstalacion]}</Etiqueta>
                  <Etiqueta tono="azul">{ETIQUETAS_ESTADO_EXPEDIENTE[expediente.estado]}</Etiqueta>
                  {expediente.esCampana && <Etiqueta tono="ambar">Campaña</Etiqueta>}
                  <Etiqueta tono={avance.completo ? "verde" : "ambar"}>
                    {avance.recibidos}/{avance.total}
                  </Etiqueta>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
