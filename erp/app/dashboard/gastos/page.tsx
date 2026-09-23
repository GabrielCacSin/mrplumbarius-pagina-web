import Link from "next/link";
import { prisma } from "@/lib/db";
import { calcularTotales, formatearEuros } from "@/lib/domain/dinero";
import { diasEntre, formatearFecha, hoyMadrid } from "@/lib/domain/fechas";
import {
  calcularMargen,
  ingresosAceptados,
  nivelMargen,
  sumarCentimos,
  type NivelMargen,
} from "@/lib/domain/margen";
import { estadoVencimiento } from "@/lib/domain/pagos";
import { CATEGORIAS_GASTO } from "@/lib/enums";
import { ETIQUETAS_CATEGORIA_GASTO, ETIQUETAS_TIPO_DOCUMENTO_GASTO } from "@/lib/etiquetas";
import { EstadoVencimientoEtiqueta, MargenEtiqueta } from "../_components/estados";
import { Categoria } from "../_components/etiqueta";
import {
  BOTON_PRIMARIO,
  BOTON_SECUNDARIO,
  SUBTITULO,
  TARJETA,
  TEXTO_SECUNDARIO,
  TITULO,
  TITULO_TARJETA,
  chipFiltro,
} from "../_components/estilos";
import { marcarGastoPagadoAction } from "./actions";

const ORDEN_NIVEL: Record<NivelMargen, number> = { perdida: 0, bajo: 1, correcto: 2, "sin-datos": 3 };

export default async function GastosPage(props: PageProps<"/dashboard/gastos">) {
  const parametros = await props.searchParams;
  const obraId = typeof parametros.obraId === "string" ? parametros.obraId : "";
  const categoria = CATEGORIAS_GASTO.find((c) => c === parametros.categoria);
  const pago = parametros.pago === "pendiente" || parametros.pago === "pagado" ? parametros.pago : undefined;
  const hoy = hoyMadrid();

  const [gastos, obrasConDatos] = await Promise.all([
    prisma.gasto.findMany({
      where: {
        ...(obraId ? { obraId } : {}),
        ...(categoria ? { categoria } : {}),
        ...(pago === "pendiente" ? { fechaPago: null } : {}),
        ...(pago === "pagado" ? { fechaPago: { not: null } } : {}),
      },
      orderBy: [{ fecha: "desc" }, { createdAt: "desc" }],
      take: 300,
      include: { obra: { select: { id: true, nombre: true } }, proveedor: { select: { id: true, nombre: true } } },
    }),
    prisma.obra.findMany({
      where: { OR: [{ presupuestos: { some: { estado: "ACEPTADO" } } }, { gastos: { some: {} } }] },
      select: {
        id: true,
        nombre: true,
        cliente: { select: { nombre: true } },
        presupuestos: { select: { estado: true, baseCentimos: true } },
        gastos: { select: { baseCentimos: true } },
      },
    }),
  ]);

  const margenes = obrasConDatos
    .map((obra) => {
      const ingresos = ingresosAceptados(obra.presupuestos);
      const costes = sumarCentimos(obra.gastos.map((g) => g.baseCentimos));
      return { obra, ingresos, costes, ...calcularMargen(ingresos, costes), nivel: nivelMargen(ingresos, costes) };
    })
    .sort((a, b) => ORDEN_NIVEL[a.nivel] - ORDEN_NIVEL[b.nivel] || a.margenCentimos - b.margenCentimos);

  const enlace = (cambios: Record<string, string | undefined>) => {
    const consulta = new URLSearchParams();
    const actuales: Record<string, string | undefined> = { obraId, categoria, pago, ...cambios };
    for (const [clave, valor] of Object.entries(actuales)) if (valor) consulta.set(clave, valor);
    const texto = consulta.toString();
    return texto ? `/dashboard/gastos?${texto}` : "/dashboard/gastos";
  };

  const filas = gastos.map((g) => ({ ...g, totales: calcularTotales(g.baseCentimos, g.ivaPorcentaje) }));
  const totalBase = sumarCentimos(filas.map((f) => f.totales.baseCentimos));
  const totalIva = sumarCentimos(filas.map((f) => f.totales.ivaCentimos));
  const obraFiltrada = obraId ? gastos[0]?.obra.nombre ?? obrasConDatos.find((o) => o.id === obraId)?.nombre : undefined;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={TITULO}>Gastos</h1>
        <Link href="/dashboard/gastos/nuevo" className={BOTON_PRIMARIO}>
          Nuevo gasto
        </Link>
      </div>

      <section className="space-y-3" aria-label="Margen por obra">
        <h2 className={SUBTITULO}>Margen por obra</h2>
        <p className={TEXTO_SECUNDARIO}>
          Ingresos = presupuestos aceptados; costes = gastos registrados. Todo sin IVA. Ordenado de peor a mejor margen.
        </p>
        {margenes.length === 0 ? (
          <p className={TEXTO_SECUNDARIO}>Todavía no hay obras con presupuesto aceptado o gastos.</p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-300 bg-white shadow-sm">
            <table className="min-w-full text-base">
              <thead className="bg-slate-100 text-left text-xs font-semibold uppercase tracking-wide text-slate-700">
                <tr>
                  <th className="px-3 py-2">Obra</th>
                  <th className="px-3 py-2 text-right">Ingresos</th>
                  <th className="px-3 py-2 text-right">Costes</th>
                  <th className="px-3 py-2 text-right">Margen</th>
                  <th className="px-3 py-2">Situación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {margenes.map((m) => (
                  <tr key={m.obra.id}>
                    <td className="px-3 py-2">
                      <Link href={`/dashboard/obras/${m.obra.id}`} className="font-semibold text-slate-900 hover:underline">
                        {m.obra.nombre}
                      </Link>
                      <p className={TEXTO_SECUNDARIO}>{m.obra.cliente.nombre}</p>
                    </td>
                    <td className="px-3 py-2 text-right">{formatearEuros(m.ingresos)}</td>
                    <td className="px-3 py-2 text-right">
                      <Link href={enlace({ obraId: m.obra.id })} className="hover:underline">
                        {formatearEuros(m.costes)}
                      </Link>
                    </td>
                    <td className="px-3 py-2 text-right font-semibold">
                      {formatearEuros(m.margenCentimos)}
                      {m.porcentaje !== null && <span className="ml-1 font-normal text-slate-600">({m.porcentaje} %)</span>}
                    </td>
                    <td className="px-3 py-2">
                      <MargenEtiqueta nivel={m.nivel} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="space-y-4" aria-label="Listado de gastos">
        <h2 className={SUBTITULO}>Gastos registrados</h2>

        <div className="flex flex-wrap gap-2">
          <Link href={enlace({ categoria: undefined })} className={chipFiltro(!categoria)}>
            Todas las categorías
          </Link>
          {CATEGORIAS_GASTO.map((c) => (
            <Link key={c} href={enlace({ categoria: c })} className={chipFiltro(categoria === c)}>
              {ETIQUETAS_CATEGORIA_GASTO[c]}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href={enlace({ pago: undefined })} className={chipFiltro(!pago)}>
            Todos
          </Link>
          <Link href={enlace({ pago: "pendiente" })} className={chipFiltro(pago === "pendiente")}>
            Pendientes de pago
          </Link>
          <Link href={enlace({ pago: "pagado" })} className={chipFiltro(pago === "pagado")}>
            Pagados
          </Link>
          {obraId && (
            <Link href={enlace({ obraId: undefined })} className={BOTON_SECUNDARIO}>
              Obra: {obraFiltrada ?? "seleccionada"} · quitar filtro
            </Link>
          )}
        </div>

        {filas.length === 0 ? (
          <p className={TEXTO_SECUNDARIO}>No hay gastos con estos filtros.</p>
        ) : (
          <>
            <p className="text-base text-slate-800">
              {filas.length === 1 ? "1 gasto" : `${filas.length} gastos`} · Base{" "}
              <strong>{formatearEuros(totalBase)}</strong> · IVA {formatearEuros(totalIva)} · Total{" "}
              <strong>{formatearEuros(totalBase + totalIva)}</strong>
            </p>
            <ul className="space-y-3">
              {filas.map((gasto) => {
                const estado = estadoVencimiento({ pagadoEl: gasto.fechaPago, vencimiento: gasto.vencimientoPago }, hoy);
                const dias = gasto.vencimientoPago ? diasEntre(hoy, gasto.vencimientoPago) : null;
                return (
                  <li key={gasto.id} className={`${TARJETA} space-y-3`}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-0.5">
                        <Link href={`/dashboard/gastos/${gasto.id}/editar`} className={TITULO_TARJETA}>
                          {gasto.concepto}
                        </Link>
                        <p className={TEXTO_SECUNDARIO}>
                          <Link href={`/dashboard/obras/${gasto.obra.id}`} className="hover:underline">
                            {gasto.obra.nombre}
                          </Link>
                          {gasto.proveedor ? ` · ${gasto.proveedor.nombre}` : ""} · {formatearFecha(gasto.fecha)}
                        </p>
                        <p className={TEXTO_SECUNDARIO}>
                          {ETIQUETAS_TIPO_DOCUMENTO_GASTO[gasto.tipoDocumento]}
                          {gasto.referenciaDocumento ? ` ${gasto.referenciaDocumento}` : ""}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-slate-900">{formatearEuros(gasto.totales.totalCentimos)}</p>
                        <p className={TEXTO_SECUNDARIO}>
                          Base {formatearEuros(gasto.totales.baseCentimos)} + IVA {gasto.ivaPorcentaje} %
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Categoria>{ETIQUETAS_CATEGORIA_GASTO[gasto.categoria]}</Categoria>
                        <EstadoVencimientoEtiqueta estado={estado} dias={dias} pagadoTexto="Pagado" />
                        {gasto.fechaPago && (
                          <span className={TEXTO_SECUNDARIO}>el {formatearFecha(gasto.fechaPago)}</span>
                        )}
                      </div>
                      <form action={marcarGastoPagadoAction.bind(null, gasto.id, !gasto.fechaPago)}>
                        <button type="submit" className={gasto.fechaPago ? BOTON_SECUNDARIO : BOTON_PRIMARIO}>
                          {gasto.fechaPago ? "Marcar pendiente" : "Marcar pagado"}
                        </button>
                      </form>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
