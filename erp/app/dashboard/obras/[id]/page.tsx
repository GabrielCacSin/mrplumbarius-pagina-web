import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { calcularTotales, formatearEuros } from "@/lib/domain/dinero";
import { progreso } from "@/lib/domain/expediente";
import { formatearFecha, hoyMadrid } from "@/lib/domain/fechas";
import { estadoVisible } from "@/lib/domain/presupuesto";
import { ESTADOS_OBRA } from "@/lib/enums";
import { ETIQUETAS_ESTADO_OBRA, ETIQUETAS_TIPO_INSTALACION, ETIQUETAS_TIPO_OBRA } from "@/lib/etiquetas";
import { EstadoExpedienteEtiqueta, EstadoObraEtiqueta, EstadoPresupuestoEtiqueta } from "../../_components/estados";
import { Categoria, Progreso } from "../../_components/etiqueta";
import {
  BOTON_PRIMARIO,
  BOTON_SECUNDARIO,
  INPUT,
  SUBTITULO,
  TARJETA,
  TEXTO_SECUNDARIO,
  TITULO,
  TITULO_TARJETA,
} from "../../_components/estilos";
import { cambiarEstadoObraAction } from "../actions";
import { BloqueCobros } from "./_bloques/cobros";
import { BloqueMargen } from "./_bloques/margen";
import { BloqueOfertas } from "./_bloques/ofertas";

export default async function ObraFichaPage(props: PageProps<"/dashboard/obras/[id]">) {
  const { id } = await props.params;
  const obra = await prisma.obra.findUnique({
    where: { id },
    include: {
      cliente: { select: { id: true, nombre: true } },
      presupuestos: { orderBy: { fechaEmision: "desc" } },
      gastos: { orderBy: [{ fecha: "desc" }, { createdAt: "desc" }] },
      cobros: { orderBy: { fechaVencimiento: "asc" } },
      ofertas: { orderBy: { fechaSolicitud: "desc" }, include: { proveedor: { select: { nombre: true } } } },
      expedientes: {
        orderBy: { createdAt: "desc" },
        include: { documentos: { select: { recibido: true } } },
      },
    },
  });
  if (!obra) notFound();
  const hoy = hoyMadrid();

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
          <p className="text-base text-slate-700">
            Cliente:{" "}
            <Link href={`/dashboard/clientes/${obra.cliente.id}`} className="font-medium hover:underline">
              {obra.cliente.nombre}
            </Link>
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <EstadoObraEtiqueta estado={obra.estado} />
            <Categoria>{ETIQUETAS_TIPO_OBRA[obra.tipo]}</Categoria>
          </div>
        </div>
        <Link href={`/dashboard/obras/${obra.id}/editar`} className={BOTON_SECUNDARIO}>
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

      <form action={cambiarEstadoObraAction.bind(null, obra.id)} className="flex flex-wrap items-end gap-2">
        <div className="space-y-1">
          <label htmlFor="estado" className="text-sm font-medium text-slate-800">
            Cambiar estado
          </label>
          <select
            id="estado"
            name="estado"
            defaultValue={obra.estado}
            className={`${INPUT} w-auto`}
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

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className={SUBTITULO}>Presupuestos</h2>
          <Link href={`/dashboard/presupuestos/nuevo?obraId=${obra.id}`} className={BOTON_PRIMARIO}>
            Nuevo presupuesto
          </Link>
        </div>
        {obra.presupuestos.length === 0 ? (
          <p className={TEXTO_SECUNDARIO}>Esta obra todavía no tiene presupuestos.</p>
        ) : (
          <ul className="space-y-2">
            {obra.presupuestos.map((p) => (
              <li key={p.id} className={`${TARJETA} flex flex-wrap items-center justify-between gap-2`}>
                <Link href={`/dashboard/presupuestos/${p.id}`} className={TITULO_TARJETA}>
                  {p.referencia ?? "Sin referencia"}
                </Link>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-base font-bold text-slate-900">
                    {formatearEuros(calcularTotales(p.baseCentimos, p.ivaPorcentaje).totalCentimos)}
                  </span>
                  <EstadoPresupuestoEtiqueta estado={estadoVisible(p, hoy)} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <BloqueMargen obraId={obra.id} presupuestos={obra.presupuestos} gastos={obra.gastos} />

      <BloqueCobros obraId={obra.id} presupuestos={obra.presupuestos} cobros={obra.cobros} />

      <BloqueOfertas obraId={obra.id} ofertas={obra.ofertas} />

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className={SUBTITULO}>Legalizaciones</h2>
          <Link href={`/dashboard/legalizaciones/nuevo?obraId=${obra.id}`} className={BOTON_PRIMARIO}>
            Nuevo expediente
          </Link>
        </div>
        {obra.expedientes.length === 0 ? (
          <p className={TEXTO_SECUNDARIO}>Esta obra todavía no tiene expedientes de legalización.</p>
        ) : (
          <ul className="space-y-2">
            {obra.expedientes.map((expediente) => {
              const avance = progreso(expediente.documentos);
              return (
                <li key={expediente.id} className={`${TARJETA} flex flex-wrap items-center justify-between gap-2`}>
                  <Link
                    href={`/dashboard/legalizaciones/${expediente.id}`}
                    className={TITULO_TARJETA}
                  >
                    {ETIQUETAS_TIPO_INSTALACION[expediente.tipoInstalacion]}
                    {expediente.esCampana ? " (campaña)" : ""}
                  </Link>
                  <div className="flex flex-wrap items-center gap-3">
                    <EstadoExpedienteEtiqueta estado={expediente.estado} />
                    <Progreso recibidos={avance.recibidos} total={avance.total} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
