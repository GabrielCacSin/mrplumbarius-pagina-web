import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatearEuros } from "@/lib/domain/dinero";
import { fechaAInput, formatearFecha, hoyMadrid } from "@/lib/domain/fechas";
import { requiereSeguimientoOferta, diasSinRespuestaOferta, transicionesOferta } from "@/lib/domain/oferta";
import type { EstadoOferta } from "@/lib/enums";
import { EstadoOfertaEtiqueta } from "../../_components/estados";
import { Alerta } from "../../_components/etiqueta";
import {
  BOTON_PRIMARIO,
  BOTON_SECUNDARIO,
  INPUT,
  SUBTITULO,
  TARJETA,
  TEXTO_SECUNDARIO,
  TITULO,
} from "../../_components/estilos";
import { cambiarEstadoOfertaAction } from "../actions";

function textoTransicion(hacia: EstadoOferta): string {
  if (hacia === "RECIBIDA") return "Marcar como recibida";
  if (hacia === "ELEGIDA") return "Elegir esta oferta";
  return "Descartar oferta";
}

export default async function OfertaFichaPage(props: PageProps<"/dashboard/ofertas/[id]">) {
  const { id } = await props.params;
  const parametros = await props.searchParams;
  const oferta = await prisma.ofertaProveedor.findUnique({
    where: { id },
    include: {
      obra: { select: { id: true, nombre: true } },
      proveedor: { select: { id: true, nombre: true } },
    },
  });
  if (!oferta) notFound();

  const hoy = hoyMadrid();
  const dias = diasSinRespuestaOferta(oferta, hoy);
  const caducada =
    oferta.estado === "RECIBIDA" && oferta.validaHasta !== null && oferta.validaHasta.getTime() < hoy.getTime();

  const datos: [string, string][] = [
    ["Pedida el", formatearFecha(oferta.fechaSolicitud)],
    ["Respuesta el", oferta.fechaRespuesta ? formatearFecha(oferta.fechaRespuesta) : "—"],
    ["Importe (sin IVA)", oferta.importeCentimos !== null ? formatearEuros(oferta.importeCentimos) : "—"],
    ["Válida hasta", oferta.validaHasta ? formatearFecha(oferta.validaHasta) : "—"],
    ["Referencia", oferta.referencia ?? "—"],
    ["Notas", oferta.notas ?? "—"],
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className={TITULO}>{oferta.descripcion}</h1>
          <p className="text-base text-slate-700">
            <Link href={`/dashboard/proveedores/${oferta.proveedor.id}`} className="font-medium hover:underline">
              {oferta.proveedor.nombre}
            </Link>{" "}
            ·{" "}
            <Link href={`/dashboard/obras/${oferta.obra.id}`} className="hover:underline">
              {oferta.obra.nombre}
            </Link>
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <EstadoOfertaEtiqueta estado={oferta.estado} />
            {requiereSeguimientoOferta(oferta, hoy) && dias !== null && (
              <Alerta nivel="atencion">Sin respuesta {dias} días</Alerta>
            )}
            {caducada && <Alerta nivel="critica">Oferta caducada</Alerta>}
          </div>
        </div>
        <Link href={`/dashboard/ofertas/${oferta.id}/editar`} className={BOTON_SECUNDARIO}>
          Editar
        </Link>
      </div>

      {parametros.error === "importe" && (
        <p role="alert" className="text-sm font-medium text-red-700">
          Indica un importe válido mayor que cero para marcar la oferta como recibida.
        </p>
      )}

      <dl className={`${TARJETA} grid gap-3 sm:grid-cols-2`}>
        {datos.map(([etiqueta, valor]) => (
          <div key={etiqueta}>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">{etiqueta}</dt>
            <dd className="whitespace-pre-line text-base text-slate-900">{valor}</dd>
          </div>
        ))}
      </dl>

      <section className="space-y-3" aria-label="Seguimiento de la oferta">
        <h2 className={SUBTITULO}>Seguimiento</h2>
        {transicionesOferta(oferta.estado).map((hacia) => {
          const necesitaImporte = hacia === "RECIBIDA" && oferta.importeCentimos === null;
          return (
            <form
              key={hacia}
              action={cambiarEstadoOfertaAction.bind(null, oferta.id, hacia)}
              className="flex flex-wrap items-end gap-3"
            >
              {necesitaImporte && (
                <>
                  <div className="space-y-1">
                    <label htmlFor={`importe-${hacia}`} className="text-sm font-medium text-slate-800">
                      Importe (€, sin IVA)
                    </label>
                    <input
                      id={`importe-${hacia}`}
                      name="importe"
                      inputMode="decimal"
                      required
                      className={`${INPUT} w-40`}
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor={`valida-${hacia}`} className="text-sm font-medium text-slate-800">
                      Válida hasta (opcional)
                    </label>
                    <input id={`valida-${hacia}`} name="validaHasta" type="date" className={`${INPUT} w-auto`} />
                  </div>
                </>
              )}
              {necesitaImporte && (
                <div className="space-y-1">
                  <label htmlFor={`fecha-${hacia}`} className="text-sm font-medium text-slate-800">
                    Fecha de respuesta
                  </label>
                  <input
                    id={`fecha-${hacia}`}
                    name="fecha"
                    type="date"
                    defaultValue={fechaAInput(hoy)}
                    className={`${INPUT} w-auto`}
                  />
                </div>
              )}
              <button type="submit" className={hacia === "DESCARTADA" ? BOTON_SECUNDARIO : BOTON_PRIMARIO}>
                {oferta.estado !== "SOLICITADA" && hacia === "RECIBIDA" ? "Volver a recibida" : textoTransicion(hacia)}
              </button>
            </form>
          );
        })}
      </section>

      <p className={TEXTO_SECUNDARIO}>
        Elegir una oferta no crea ningún gasto: cuando llegue el albarán o la factura, regístralo en Gastos.
      </p>
    </div>
  );
}
