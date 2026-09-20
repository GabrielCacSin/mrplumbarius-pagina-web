import Link from "next/link";
import { prisma } from "@/lib/db";
import { agruparCaducidades, textoDias } from "@/lib/domain/caducidad";
import { formatearFecha, hoyMadrid } from "@/lib/domain/fechas";
import { ETIQUETAS_TIPO_CADUCIDAD } from "@/lib/etiquetas";
import { BOTON_PRIMARIO, SUBTITULO, TARJETA, TEXTO_SECUNDARIO, TITULO, TITULO_TARJETA } from "../_components/estilos";
import { Alerta, Estado, type NivelAlerta } from "../_components/etiqueta";

type Elemento = {
  id: string;
  tipo: keyof typeof ETIQUETAS_TIPO_CADUCIDAD;
  titulo: string;
  responsable: string | null;
  fechaVencimiento: Date;
  diasRestantes: number;
};

function Grupo({
  titulo,
  nivel,
  elementos,
}: {
  titulo: string;
  nivel: NivelAlerta | null;
  elementos: Elemento[];
}) {
  return (
    <section className="space-y-3" aria-label={titulo}>
      <h2 className={SUBTITULO}>
        {titulo} <span className="text-base font-normal text-slate-600">({elementos.length})</span>
      </h2>
      {elementos.length === 0 ? (
        <p className={TEXTO_SECUNDARIO}>Nada en este grupo.</p>
      ) : (
        <ul className="space-y-3">
          {elementos.map((c) => (
            <li key={c.id} className={`${TARJETA} flex flex-wrap items-center justify-between gap-3`}>
              <div className="space-y-0.5">
                <Link href={`/dashboard/caducidades/${c.id}/editar`} className={TITULO_TARJETA}>
                  {c.titulo}
                </Link>
                <p className={TEXTO_SECUNDARIO}>
                  {ETIQUETAS_TIPO_CADUCIDAD[c.tipo]}
                  {c.responsable ? ` · ${c.responsable}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-base font-medium text-slate-800">{formatearFecha(c.fechaVencimiento)}</span>
                {nivel ? (
                  <Alerta nivel={nivel}>{textoDias(c.diasRestantes)}</Alerta>
                ) : (
                  <Estado tono="gris">{textoDias(c.diasRestantes)}</Estado>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default async function CaducidadesPage() {
  const caducidades = await prisma.caducidad.findMany({ orderBy: { fechaVencimiento: "asc" } });
  const grupos = agruparCaducidades(caducidades, hoyMadrid());

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={TITULO}>Caducidades</h1>
        <Link href="/dashboard/caducidades/nueva" className={BOTON_PRIMARIO}>
          Nueva caducidad
        </Link>
      </div>
      <Grupo titulo="Vencidas" nivel="critica" elementos={grupos.vencidas} />
      <Grupo titulo="Próximas" nivel="atencion" elementos={grupos.proximas} />
      <Grupo titulo="Más adelante" nivel={null} elementos={grupos.futuras} />
    </div>
  );
}
