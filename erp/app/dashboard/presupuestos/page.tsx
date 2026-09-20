import Link from "next/link";
import { prisma } from "@/lib/db";
import { calcularTotales, formatearEuros } from "@/lib/domain/dinero";
import { formatearFecha, hoyMadrid } from "@/lib/domain/fechas";
import { diasSinRespuesta, estadoVisible, requiereSeguimiento } from "@/lib/domain/presupuesto";
import { ESTADOS_PRESUPUESTO } from "@/lib/enums";
import { ETIQUETAS_ESTADO_PRESUPUESTO } from "@/lib/etiquetas";
import { Alerta } from "../_components/etiqueta";
import { EstadoPresupuestoEtiqueta } from "../_components/estados";
import { BOTON_PRIMARIO, TARJETA, TEXTO_SECUNDARIO, TITULO, TITULO_TARJETA, chipFiltro } from "../_components/estilos";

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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={TITULO}>Presupuestos</h1>
        <Link href="/dashboard/presupuestos/nuevo" className={BOTON_PRIMARIO}>
          Nuevo presupuesto
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href="/dashboard/presupuestos" className={chipFiltro(!estado)}>
          Todos
        </Link>
        {ESTADOS_PRESUPUESTO.map((e) => (
          <Link key={e} href={`/dashboard/presupuestos?estado=${e}`} className={chipFiltro(estado === e)}>
            {ETIQUETAS_ESTADO_PRESUPUESTO[e]}
          </Link>
        ))}
      </div>

      {presupuestos.length === 0 ? (
        <p className={TEXTO_SECUNDARIO}>No hay presupuestos en este estado.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {presupuestos.map((p) => {
            const totales = calcularTotales(p.baseCentimos, p.ivaPorcentaje);
            const dias = diasSinRespuesta(p, hoy);
            return (
              <li key={p.id} className={`${TARJETA} space-y-3`}>
                <div className="flex items-start justify-between gap-2">
                  <Link href={`/dashboard/presupuestos/${p.id}`} className={TITULO_TARJETA}>
                    {p.referencia ?? "Sin referencia"}
                  </Link>
                  <span className="text-lg font-bold text-slate-900">{formatearEuros(totales.totalCentimos)}</span>
                </div>
                <div>
                  <p className="text-base text-slate-800">{p.obra.nombre}</p>
                  <p className={TEXTO_SECUNDARIO}>{p.obra.cliente.nombre}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <EstadoPresupuestoEtiqueta estado={estadoVisible(p, hoy)} />
                  {requiereSeguimiento(p, hoy) && <Alerta nivel="atencion">Sin respuesta {dias} días</Alerta>}
                </div>
                <p className={TEXTO_SECUNDARIO}>Válido hasta {formatearFecha(p.validoHasta)}</p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
