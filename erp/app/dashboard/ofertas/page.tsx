import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatearEuros } from "@/lib/domain/dinero";
import { formatearFecha, hoyMadrid } from "@/lib/domain/fechas";
import { diasSinRespuestaOferta, requiereSeguimientoOferta } from "@/lib/domain/oferta";
import { ESTADOS_OFERTA } from "@/lib/enums";
import { ETIQUETAS_ESTADO_OFERTA } from "@/lib/etiquetas";
import { EstadoOfertaEtiqueta } from "../_components/estados";
import { Alerta } from "../_components/etiqueta";
import {
  BOTON_PRIMARIO,
  TARJETA,
  TEXTO_SECUNDARIO,
  TITULO,
  TITULO_TARJETA,
  chipFiltro,
} from "../_components/estilos";

export default async function OfertasPage(props: PageProps<"/dashboard/ofertas">) {
  const parametros = await props.searchParams;
  const estado = ESTADOS_OFERTA.find((e) => e === parametros.estado);
  const hoy = hoyMadrid();

  const ofertas = await prisma.ofertaProveedor.findMany({
    where: estado ? { estado } : {},
    orderBy: [{ fechaSolicitud: "desc" }, { createdAt: "desc" }],
    take: 200,
    include: {
      obra: { select: { id: true, nombre: true } },
      proveedor: { select: { id: true, nombre: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={TITULO}>Ofertas de proveedor</h1>
        <Link href="/dashboard/ofertas/nuevo" className={BOTON_PRIMARIO}>
          Pedir oferta
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href="/dashboard/ofertas" className={chipFiltro(!estado)}>
          Todas
        </Link>
        {ESTADOS_OFERTA.map((e) => (
          <Link key={e} href={`/dashboard/ofertas?estado=${e}`} className={chipFiltro(estado === e)}>
            {ETIQUETAS_ESTADO_OFERTA[e]}
          </Link>
        ))}
      </div>

      {ofertas.length === 0 ? (
        <p className={TEXTO_SECUNDARIO}>No hay ofertas en este estado.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {ofertas.map((oferta) => {
            const dias = diasSinRespuestaOferta(oferta, hoy);
            const caducada =
              oferta.estado === "RECIBIDA" &&
              oferta.validaHasta !== null &&
              oferta.validaHasta.getTime() < hoy.getTime();
            return (
              <li key={oferta.id} className={`${TARJETA} space-y-3`}>
                <div className="flex items-start justify-between gap-2">
                  <Link href={`/dashboard/ofertas/${oferta.id}`} className={TITULO_TARJETA}>
                    {oferta.descripcion}
                  </Link>
                  {oferta.importeCentimos !== null && (
                    <span className="text-lg font-bold text-slate-900">{formatearEuros(oferta.importeCentimos)}</span>
                  )}
                </div>
                <div>
                  <p className="text-base text-slate-800">{oferta.proveedor.nombre}</p>
                  <p className={TEXTO_SECUNDARIO}>{oferta.obra.nombre}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <EstadoOfertaEtiqueta estado={oferta.estado} />
                  {requiereSeguimientoOferta(oferta, hoy) && dias !== null && (
                    <Alerta nivel="atencion">Sin respuesta {dias} días</Alerta>
                  )}
                  {caducada && <Alerta nivel="critica">Oferta caducada</Alerta>}
                </div>
                <p className={TEXTO_SECUNDARIO}>Pedida el {formatearFecha(oferta.fechaSolicitud)}</p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
