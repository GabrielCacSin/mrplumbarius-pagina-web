import Link from "next/link";
import { prisma } from "@/lib/db";
import { agruparCaducidades } from "@/lib/domain/caducidad";
import { formatearFecha, hoyMadrid } from "@/lib/domain/fechas";
import { ETIQUETAS_TIPO_CADUCIDAD } from "@/lib/etiquetas";
import { BOTON_PRIMARIO, TARJETA, TITULO } from "../_components/estilos";
import { Etiqueta, type Tono } from "../_components/etiqueta";

function textoDias(dias: number): string {
  if (dias < 0) return dias === -1 ? "Venció ayer" : `Venció hace ${-dias} días`;
  if (dias === 0) return "Vence hoy";
  return dias === 1 ? "Vence mañana" : `Vence en ${dias} días`;
}

type Elemento = {
  id: string;
  tipo: keyof typeof ETIQUETAS_TIPO_CADUCIDAD;
  titulo: string;
  responsable: string | null;
  fechaVencimiento: Date;
  diasRestantes: number;
};

function Grupo({ titulo, tono, elementos }: { titulo: string; tono: Tono; elementos: Elemento[] }) {
  return (
    <section className="space-y-2" aria-label={titulo}>
      <h2 className="text-lg font-medium text-slate-900">
        {titulo} <span className="text-sm font-normal text-slate-500">({elementos.length})</span>
      </h2>
      {elementos.length === 0 ? (
        <p className="text-sm text-slate-500">Nada en este grupo.</p>
      ) : (
        <ul className="space-y-2">
          {elementos.map((c) => (
            <li key={c.id} className={`${TARJETA} flex flex-wrap items-center justify-between gap-2`}>
              <div>
                <Link href={`/dashboard/caducidades/${c.id}/editar`} className="font-medium text-slate-900 hover:underline">
                  {c.titulo}
                </Link>
                <p className="text-sm text-slate-600">
                  {ETIQUETAS_TIPO_CADUCIDAD[c.tipo]}
                  {c.responsable ? ` · ${c.responsable}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-700">{formatearFecha(c.fechaVencimiento)}</span>
                <Etiqueta tono={tono}>{textoDias(c.diasRestantes)}</Etiqueta>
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={TITULO}>Caducidades</h1>
        <Link href="/dashboard/caducidades/nueva" className={BOTON_PRIMARIO}>
          Nueva caducidad
        </Link>
      </div>
      <Grupo titulo="Vencidas" tono="rojo" elementos={grupos.vencidas} />
      <Grupo titulo="Próximas" tono="ambar" elementos={grupos.proximas} />
      <Grupo titulo="Más adelante" tono="gris" elementos={grupos.futuras} />
    </div>
  );
}
