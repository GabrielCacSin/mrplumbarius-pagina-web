import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { calcularTotales, formatearEuros } from "@/lib/domain/dinero";
import { fechaAInput, formatearFecha, hoyMadrid } from "@/lib/domain/fechas";
import {
  diasSinRespuesta,
  estadoVisible,
  transicionesPermitidas,
  type EstadoPresupuesto,
} from "@/lib/domain/presupuesto";
import { EstadoPresupuestoEtiqueta } from "../../_components/estados";
import {
  BOTON_PRIMARIO,
  BOTON_SECUNDARIO,
  INPUT,
  SUBTITULO,
  TARJETA,
  TEXTO_SECUNDARIO,
  TITULO,
} from "../../_components/estilos";
import { cambiarEstadoPresupuestoAction } from "../actions";

function textoTransicion(desde: EstadoPresupuesto, hacia: EstadoPresupuesto): string {
  if (hacia === "ENVIADO") {
    return desde === "PENDIENTE_ENVIO" ? "Marcar como enviado" : "Volver a «enviado» (corregir)";
  }
  return hacia === "ACEPTADO" ? "Marcar como aceptado" : "Marcar como rechazado";
}

export default async function PresupuestoFichaPage(props: PageProps<"/dashboard/presupuestos/[id]">) {
  const { id } = await props.params;
  const presupuesto = await prisma.presupuesto.findUnique({
    where: { id },
    include: { obra: { select: { id: true, nombre: true, cliente: { select: { id: true, nombre: true } } } } },
  });
  if (!presupuesto) notFound();

  const hoy = hoyMadrid();
  const totales = calcularTotales(presupuesto.baseCentimos, presupuesto.ivaPorcentaje);
  const dias = diasSinRespuesta(presupuesto, hoy);

  const datos: [string, string][] = [
    ["Emisión", formatearFecha(presupuesto.fechaEmision)],
    ["Válido hasta", formatearFecha(presupuesto.validoHasta)],
    ["Enviado el", presupuesto.fechaEnvio ? formatearFecha(presupuesto.fechaEnvio) : "—"],
    ["Respuesta el", presupuesto.fechaRespuesta ? formatearFecha(presupuesto.fechaRespuesta) : "—"],
    ["Base imponible", formatearEuros(totales.baseCentimos)],
    [`IVA (${presupuesto.ivaPorcentaje} %)`, formatearEuros(totales.ivaCentimos)],
    ["Total", formatearEuros(totales.totalCentimos)],
    ["Notas", presupuesto.notas ?? "—"],
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className={TITULO}>Presupuesto {presupuesto.referencia ?? "sin referencia"}</h1>
          <p className="text-base text-slate-700">
            <Link href={`/dashboard/obras/${presupuesto.obra.id}`} className="font-medium hover:underline">
              {presupuesto.obra.nombre}
            </Link>{" "}
            ·{" "}
            <Link href={`/dashboard/clientes/${presupuesto.obra.cliente.id}`} className="hover:underline">
              {presupuesto.obra.cliente.nombre}
            </Link>
          </p>
          <div className="flex flex-wrap gap-2">
            <EstadoPresupuestoEtiqueta estado={estadoVisible(presupuesto, hoy)} />
            {dias !== null && <span className={TEXTO_SECUNDARIO}>Enviado hace {dias} días</span>}
          </div>
        </div>
        <Link href={`/dashboard/presupuestos/${presupuesto.id}/editar`} className={BOTON_SECUNDARIO}>
          Editar
        </Link>
      </div>

      <dl className={`${TARJETA} grid gap-3 sm:grid-cols-2`}>
        {datos.map(([etiqueta, valor]) => (
          <div key={etiqueta}>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">{etiqueta}</dt>
            <dd className="whitespace-pre-line text-base text-slate-900">{valor}</dd>
          </div>
        ))}
      </dl>

      <section className="space-y-3">
        <h2 className={SUBTITULO}>Seguimiento</h2>
        {transicionesPermitidas(presupuesto.estado).map((hacia) => (
          <form
            key={hacia}
            action={cambiarEstadoPresupuestoAction.bind(null, presupuesto.id, hacia)}
            className="flex flex-wrap items-end gap-2"
          >
            <div className="space-y-1">
              <label htmlFor={`fecha-${hacia}`} className="text-sm font-medium text-slate-800">
                Fecha
              </label>
              <input
                id={`fecha-${hacia}`}
                name="fecha"
                type="date"
                defaultValue={fechaAInput(hoy)}
                className={`${INPUT} w-auto`}
              />
            </div>
            <button type="submit" className={hacia === "ACEPTADO" || hacia === "ENVIADO" ? BOTON_PRIMARIO : BOTON_SECUNDARIO}>
              {textoTransicion(presupuesto.estado, hacia)}
            </button>
          </form>
        ))}
      </section>
    </div>
  );
}
