import Link from "next/link";
import { formatearEuros } from "@/lib/domain/dinero";
import { normalizarNombre } from "@/lib/domain/duplicados";
import { ofertaMasBarata } from "@/lib/domain/oferta";
import type { EstadoOferta } from "@/lib/enums";
import { EstadoOfertaEtiqueta } from "../../../_components/estados";
import { Estado } from "../../../_components/etiqueta";
import { BOTON_PRIMARIO, SUBTITULO, TARJETA, TEXTO_SECUNDARIO } from "../../../_components/estilos";

type OfertaObra = {
  id: string;
  descripcion: string;
  estado: EstadoOferta;
  importeCentimos: number | null;
  proveedor: { nombre: string };
};

export function BloqueOfertas({ obraId, ofertas }: { obraId: string; ofertas: OfertaObra[] }) {
  // Se agrupan por lo que se pide (sin distinguir mayúsculas ni acentos) para poder compararlas.
  const grupos = new Map<string, { titulo: string; ofertas: OfertaObra[] }>();
  for (const oferta of ofertas) {
    const clave = normalizarNombre(oferta.descripcion);
    const grupo = grupos.get(clave) ?? { titulo: oferta.descripcion, ofertas: [] };
    grupo.ofertas.push(oferta);
    grupos.set(clave, grupo);
  }

  return (
    <section className="space-y-3" aria-label="Ofertas de proveedores">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={SUBTITULO}>Ofertas de proveedores</h2>
        <Link href={`/dashboard/ofertas/nuevo?obraId=${obraId}`} className={BOTON_PRIMARIO}>
          Pedir oferta
        </Link>
      </div>

      {ofertas.length === 0 ? (
        <p className={TEXTO_SECUNDARIO}>Todavía no se ha pedido ninguna oferta para esta obra.</p>
      ) : (
        <div className="space-y-4">
          {[...grupos.values()].map((grupo) => {
            const comparables = grupo.ofertas.filter(
              (o) => (o.estado === "RECIBIDA" || o.estado === "ELEGIDA") && (o.importeCentimos ?? 0) > 0,
            );
            const masBarata = comparables.length >= 2 ? ofertaMasBarata(grupo.ofertas) : null;
            return (
              <div key={grupo.titulo} className="space-y-2">
                <h3 className="text-base font-semibold text-slate-800">{grupo.titulo}</h3>
                <ul className="space-y-2">
                  {[...grupo.ofertas]
                    .sort(
                      (a, b) =>
                        (a.importeCentimos ?? Number.POSITIVE_INFINITY) - (b.importeCentimos ?? Number.POSITIVE_INFINITY),
                    )
                    .map((oferta) => (
                      <li key={oferta.id} className={`${TARJETA} flex flex-wrap items-center justify-between gap-2`}>
                        <Link href={`/dashboard/ofertas/${oferta.id}`} className="text-base font-semibold text-slate-900 hover:underline">
                          {oferta.proveedor.nombre}
                        </Link>
                        <div className="flex flex-wrap items-center gap-3">
                          {oferta.importeCentimos !== null && (
                            <span className="text-base font-bold text-slate-900">
                              {formatearEuros(oferta.importeCentimos)}
                            </span>
                          )}
                          {masBarata === oferta.id && <Estado tono="azul">Más barata</Estado>}
                          <EstadoOfertaEtiqueta estado={oferta.estado} />
                        </div>
                      </li>
                    ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
