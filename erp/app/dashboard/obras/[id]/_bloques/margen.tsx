import Link from "next/link";
import { formatearEuros } from "@/lib/domain/dinero";
import { formatearFecha } from "@/lib/domain/fechas";
import { calcularMargen, costesPorCategoria, ingresosAceptados, nivelMargen, sumarCentimos } from "@/lib/domain/margen";
import { CATEGORIAS_GASTO, type CategoriaGasto } from "@/lib/enums";
import { ETIQUETAS_CATEGORIA_GASTO } from "@/lib/etiquetas";
import { MargenEtiqueta } from "../../../_components/estados";
import { BOTON_PRIMARIO, SUBTITULO, TARJETA, TEXTO_SECUNDARIO } from "../../../_components/estilos";

type PresupuestoMargen = { estado: string; baseCentimos: number };
type GastoMargen = {
  id: string;
  concepto: string;
  categoria: CategoriaGasto;
  baseCentimos: number;
  fecha: Date;
};

export function BloqueMargen({
  obraId,
  presupuestos,
  gastos,
}: {
  obraId: string;
  presupuestos: PresupuestoMargen[];
  gastos: GastoMargen[];
}) {
  const ingresos = ingresosAceptados(presupuestos);
  const costes = sumarCentimos(gastos.map((g) => g.baseCentimos));
  const { margenCentimos, porcentaje } = calcularMargen(ingresos, costes);
  const porCategoria = costesPorCategoria(gastos);

  return (
    <section className="space-y-3" aria-label="Margen">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={SUBTITULO}>Margen</h2>
        <Link href={`/dashboard/gastos/nuevo?obraId=${obraId}&volverA=obra`} className={BOTON_PRIMARIO}>
          Añadir gasto
        </Link>
      </div>

      <dl className={`${TARJETA} grid gap-4 sm:grid-cols-3`}>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">Ingresos aceptados (sin IVA)</dt>
          <dd className="text-lg font-bold text-slate-900">{formatearEuros(ingresos)}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">Costes (sin IVA)</dt>
          <dd className="text-lg font-bold text-slate-900">{formatearEuros(costes)}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">Margen</dt>
          <dd className="text-lg font-bold text-slate-900">
            {formatearEuros(margenCentimos)}
            {porcentaje !== null && <span className="ml-1 text-base font-normal text-slate-600">({porcentaje} %)</span>}
          </dd>
          <div className="mt-1">
            <MargenEtiqueta nivel={nivelMargen(ingresos, costes)} />
          </div>
        </div>
      </dl>

      {gastos.length === 0 ? (
        <p className={TEXTO_SECUNDARIO}>Esta obra todavía no tiene gastos registrados.</p>
      ) : (
        <>
          <ul className="flex flex-wrap gap-x-6 gap-y-1 text-base text-slate-800">
            {CATEGORIAS_GASTO.filter((c) => porCategoria[c]).map((c) => (
              <li key={c}>
                {ETIQUETAS_CATEGORIA_GASTO[c]}: <strong>{formatearEuros(porCategoria[c]!)}</strong>
              </li>
            ))}
          </ul>
          <ul className="space-y-2">
            {gastos.map((gasto) => (
              <li key={gasto.id} className={`${TARJETA} flex flex-wrap items-center justify-between gap-2`}>
                <Link href={`/dashboard/gastos/${gasto.id}/editar?volverA=obra`} className="text-base font-semibold text-slate-900 hover:underline">
                  {gasto.concepto}
                </Link>
                <span className={TEXTO_SECUNDARIO}>
                  {formatearFecha(gasto.fecha)} · {ETIQUETAS_CATEGORIA_GASTO[gasto.categoria]} ·{" "}
                  <strong className="text-slate-900">{formatearEuros(gasto.baseCentimos)}</strong>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
