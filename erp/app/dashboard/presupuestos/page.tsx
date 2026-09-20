import Link from "next/link";
import { prisma } from "@/lib/db";
import { calcularTotales, formatearEuros } from "@/lib/domain/dinero";
import { formatearFecha, hoyMadrid } from "@/lib/domain/fechas";
import { diasSinRespuesta, estadoVisible, requiereSeguimiento } from "@/lib/domain/presupuesto";
import { ESTADOS_PRESUPUESTO } from "@/lib/enums";
import { ETIQUETAS_ESTADO_PRESUPUESTO } from "@/lib/etiquetas";
import { BOTON_PRIMARIO, TARJETA, TITULO } from "../_components/estilos";
import { Etiqueta } from "../_components/etiqueta";
import { EtiquetaEstadoPresupuesto } from "./etiqueta-estado";

export default async function PresupuestosPage(props: PageProps<"/dashboard/presupuestos">) {
  const parametros = await props.searchParams;
  const estado = ESTADOS_PRESUPUESTO.find((e) => e === parametros.estado);
  const hoy = hoyMadrid();

  const presupuestos = await prisma.presupuesto.findMany({
    where: estado ? { estado } : {},
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { obra: { select: { id: true, nombre: true, cliente: { select: { id: true, nombre: true } } } } },
  });

  const filtro = (activo: boolean) =>
    `rounded-full border px-3 py-1 text-sm ${
      activo ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-700"
    }`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={TITULO}>Presupuestos</h1>
        <Link href="/dashboard/presupuestos/nuevo" className={BOTON_PRIMARIO}>
          Nuevo presupuesto
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href="/dashboard/presupuestos" className={filtro(!estado)}>
          Todos
        </Link>
        {ESTADOS_PRESUPUESTO.map((e) => (
          <Link key={e} href={`/dashboard/presupuestos?estado=${e}`} className={filtro(estado === e)}>
            {ETIQUETAS_ESTADO_PRESUPUESTO[e]}
          </Link>
        ))}
      </div>

      {presupuestos.length === 0 ? (
        <p className="text-sm text-slate-500">No hay presupuestos en este estado.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {presupuestos.map((p) => {
            const totales = calcularTotales(p.baseCentimos, p.ivaPorcentaje);
            const dias = diasSinRespuesta(p, hoy);
            return (
              <li key={p.id} className={TARJETA}>
                <Link href={`/dashboard/presupuestos/${p.id}`} className="font-medium text-slate-900 hover:underline">
                  {p.referencia ?? "Sin referencia"}
                </Link>
                <p className="text-sm text-slate-600">
                  {p.obra.nombre} · {p.obra.cliente.nombre}
                </p>
                <p className="mt-1 text-sm font-medium text-slate-900">{formatearEuros(totales.totalCentimos)}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <EtiquetaEstadoPresupuesto estado={estadoVisible(p, hoy)} />
                  {requiereSeguimiento(p, hoy) && <Etiqueta tono="ambar">Sin respuesta {dias} días</Etiqueta>}
                  <span className="text-xs text-slate-500">Válido hasta {formatearFecha(p.validoHasta)}</span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
