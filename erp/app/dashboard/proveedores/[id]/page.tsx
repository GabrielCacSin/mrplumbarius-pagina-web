import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { calcularTotales, formatearEuros } from "@/lib/domain/dinero";
import { formatearFecha } from "@/lib/domain/fechas";
import { sumarCentimos } from "@/lib/domain/margen";
import { ETIQUETAS_CATEGORIA_GASTO, ETIQUETAS_TIPO_DOCUMENTO_GASTO } from "@/lib/etiquetas";
import { EstadoOfertaEtiqueta } from "../../_components/estados";
import { Categoria, Estado } from "../../_components/etiqueta";
import {
  BOTON_SECUNDARIO,
  SUBTITULO,
  TARJETA,
  TEXTO_SECUNDARIO,
  TITULO,
  TITULO_TARJETA,
} from "../../_components/estilos";
import { cambiarActivoProveedorAction } from "../actions";

export default async function ProveedorFichaPage(props: PageProps<"/dashboard/proveedores/[id]">) {
  const { id } = await props.params;
  const proveedor = await prisma.proveedor.findUnique({
    where: { id },
    include: {
      ofertas: { orderBy: { fechaSolicitud: "desc" }, include: { obra: { select: { id: true, nombre: true } } } },
      gastos: { orderBy: { fecha: "desc" }, include: { obra: { select: { id: true, nombre: true } } } },
    },
  });
  if (!proveedor) notFound();

  const datos: [string, string | null][] = [
    ["Teléfono", proveedor.telefono],
    ["Email", proveedor.email],
    ["Notas", proveedor.notas],
  ];
  const totalBase = sumarCentimos(proveedor.gastos.map((g) => g.baseCentimos));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className={TITULO}>{proveedor.nombre}</h1>
          {!proveedor.activo && <Estado tono="gris">Archivado</Estado>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/dashboard/proveedores/${proveedor.id}/editar`} className={BOTON_SECUNDARIO}>
            Editar
          </Link>
          <form action={cambiarActivoProveedorAction.bind(null, proveedor.id, !proveedor.activo)}>
            <button type="submit" className={BOTON_SECUNDARIO}>
              {proveedor.activo ? "Archivar" : "Reactivar"}
            </button>
          </form>
        </div>
      </div>

      <dl className={`${TARJETA} grid gap-3 sm:grid-cols-2`}>
        {datos.map(([etiqueta, valor]) => (
          <div key={etiqueta}>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">{etiqueta}</dt>
            <dd className="whitespace-pre-line text-base text-slate-900">{valor || "—"}</dd>
          </div>
        ))}
      </dl>

      <section className="space-y-3" aria-label="Ofertas del proveedor">
        <h2 className={SUBTITULO}>Ofertas</h2>
        {proveedor.ofertas.length === 0 ? (
          <p className={TEXTO_SECUNDARIO}>Todavía no se le ha pedido ninguna oferta.</p>
        ) : (
          <ul className="space-y-2">
            {proveedor.ofertas.map((oferta) => (
              <li key={oferta.id} className={`${TARJETA} flex flex-wrap items-center justify-between gap-2`}>
                <div>
                  <Link href={`/dashboard/ofertas/${oferta.id}`} className={TITULO_TARJETA}>
                    {oferta.descripcion}
                  </Link>
                  <p className={TEXTO_SECUNDARIO}>
                    {oferta.obra.nombre} · pedida el {formatearFecha(oferta.fechaSolicitud)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {oferta.importeCentimos !== null && (
                    <span className="text-base font-bold text-slate-900">{formatearEuros(oferta.importeCentimos)}</span>
                  )}
                  <EstadoOfertaEtiqueta estado={oferta.estado} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3" aria-label="Gastos del proveedor">
        <div className="flex flex-wrap items-baseline gap-3">
          <h2 className={SUBTITULO}>Gastos</h2>
          {proveedor.gastos.length > 0 && (
            <span className={TEXTO_SECUNDARIO}>Total sin IVA: {formatearEuros(totalBase)}</span>
          )}
        </div>
        {proveedor.gastos.length === 0 ? (
          <p className={TEXTO_SECUNDARIO}>Todavía no hay gastos con este proveedor.</p>
        ) : (
          <ul className="space-y-2">
            {proveedor.gastos.map((gasto) => (
              <li key={gasto.id} className={`${TARJETA} flex flex-wrap items-center justify-between gap-2`}>
                <div>
                  <Link href={`/dashboard/gastos/${gasto.id}/editar`} className={TITULO_TARJETA}>
                    {gasto.concepto}
                  </Link>
                  <p className={TEXTO_SECUNDARIO}>
                    {gasto.obra.nombre} · {formatearFecha(gasto.fecha)} ·{" "}
                    {ETIQUETAS_TIPO_DOCUMENTO_GASTO[gasto.tipoDocumento]}
                    {gasto.referenciaDocumento ? ` ${gasto.referenciaDocumento}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Categoria>{ETIQUETAS_CATEGORIA_GASTO[gasto.categoria]}</Categoria>
                  <span className="text-base font-bold text-slate-900">
                    {formatearEuros(calcularTotales(gasto.baseCentimos, gasto.ivaPorcentaje).totalCentimos)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
