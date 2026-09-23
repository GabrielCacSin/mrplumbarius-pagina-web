import Link from "next/link";
import { calcularTotales, formatearEuros } from "@/lib/domain/dinero";
import { formatearFecha, diasEntre, hoyMadrid } from "@/lib/domain/fechas";
import { sumarCentimos } from "@/lib/domain/margen";
import { estadoVencimiento, resumenCobros } from "@/lib/domain/pagos";
import { EstadoVencimientoEtiqueta } from "../../../_components/estados";
import { BOTON_PRIMARIO, SUBTITULO, TARJETA, TEXTO_SECUNDARIO } from "../../../_components/estilos";

type PresupuestoCobro = { estado: string; baseCentimos: number; ivaPorcentaje: number };
type CobroObra = {
  id: string;
  concepto: string;
  importeCentimos: number;
  fechaVencimiento: Date;
  fechaCobro: Date | null;
};

export function BloqueCobros({
  obraId,
  presupuestos,
  cobros,
}: {
  obraId: string;
  presupuestos: PresupuestoCobro[];
  cobros: CobroObra[];
}) {
  const hoy = hoyMadrid();
  const totalAceptado = sumarCentimos(
    presupuestos
      .filter((p) => p.estado === "ACEPTADO")
      .map((p) => calcularTotales(p.baseCentimos, p.ivaPorcentaje).totalCentimos),
  );
  const resumen = resumenCobros(
    totalAceptado,
    cobros.map((c) => ({ importeCentimos: c.importeCentimos, cobrado: c.fechaCobro !== null })),
  );

  const datos: [string, number][] = [
    ["Aceptado (con IVA)", totalAceptado],
    ["Cobrado", resumen.cobradoCentimos],
    ["Pendiente de cobrar", resumen.pendienteCentimos],
    ["Sin programar", resumen.sinProgramarCentimos],
  ];

  return (
    <section className="space-y-3" aria-label="Cobros">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={SUBTITULO}>Cobros</h2>
        <Link href={`/dashboard/cobros/nuevo?obraId=${obraId}&volverA=obra`} className={BOTON_PRIMARIO}>
          Programar cobro
        </Link>
      </div>

      <dl className={`${TARJETA} grid gap-4 sm:grid-cols-2 lg:grid-cols-4`}>
        {datos.map(([etiqueta, valor]) => (
          <div key={etiqueta}>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">{etiqueta}</dt>
            <dd className="text-lg font-bold text-slate-900">{formatearEuros(valor)}</dd>
          </div>
        ))}
      </dl>

      {cobros.length === 0 ? (
        <p className={TEXTO_SECUNDARIO}>Todavía no hay cobros programados para esta obra.</p>
      ) : (
        <ul className="space-y-2">
          {[...cobros]
            .sort((a, b) => a.fechaVencimiento.getTime() - b.fechaVencimiento.getTime())
            .map((cobro) => (
              <li key={cobro.id} className={`${TARJETA} flex flex-wrap items-center justify-between gap-2`}>
                <div>
                  <Link
                    href={`/dashboard/cobros/${cobro.id}/editar?volverA=obra`}
                    className="text-base font-semibold text-slate-900 hover:underline"
                  >
                    {cobro.concepto}
                  </Link>
                  <p className={TEXTO_SECUNDARIO}>Vence {formatearFecha(cobro.fechaVencimiento)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-base font-bold text-slate-900">{formatearEuros(cobro.importeCentimos)}</span>
                  <EstadoVencimientoEtiqueta
                    estado={estadoVencimiento({ pagadoEl: cobro.fechaCobro, vencimiento: cobro.fechaVencimiento }, hoy)}
                    dias={diasEntre(hoy, cobro.fechaVencimiento)}
                    pagadoTexto="Cobrado"
                  />
                </div>
              </li>
            ))}
        </ul>
      )}
    </section>
  );
}
