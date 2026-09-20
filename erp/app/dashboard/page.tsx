import Link from "next/link";
import type { ReactNode } from "react";
import { prisma } from "@/lib/db";
import { agruparCaducidades } from "@/lib/domain/caducidad";
import { formatearEuros, calcularTotales } from "@/lib/domain/dinero";
import { progreso } from "@/lib/domain/expediente";
import { formatearFecha, hoyMadrid } from "@/lib/domain/fechas";
import { diasSinRespuesta, requiereSeguimiento } from "@/lib/domain/presupuesto";
import { ETIQUETAS_TIPO_CADUCIDAD, ETIQUETAS_TIPO_INSTALACION } from "@/lib/etiquetas";
import { TARJETA, TITULO } from "./_components/estilos";
import { Etiqueta } from "./_components/etiqueta";

const MAX_POR_BLOQUE = 5;

function Bloque({
  titulo,
  verTodo,
  vacio,
  children,
}: {
  titulo: string;
  verTodo: string;
  vacio: boolean;
  children: ReactNode;
}) {
  return (
    <section aria-label={titulo} className={`${TARJETA} space-y-3`}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-medium text-slate-900">{titulo}</h2>
        <Link href={verTodo} className="text-sm font-medium text-blue-700 hover:underline">
          Ver todo
        </Link>
      </div>
      {vacio ? <p className="text-sm text-slate-500">Nada pendiente.</p> : children}
    </section>
  );
}

export default async function DashboardPage() {
  const hoy = hoyMadrid();

  const [enviados, caducidades, expedientes] = await Promise.all([
    prisma.presupuesto.findMany({
      where: { estado: "ENVIADO", fechaEnvio: { not: null } },
      orderBy: { fechaEnvio: "asc" },
      include: { obra: { select: { nombre: true, cliente: { select: { nombre: true } } } } },
    }),
    prisma.caducidad.findMany({ orderBy: { fechaVencimiento: "asc" } }),
    prisma.expediente.findMany({
      where: { estado: "ABIERTO" },
      orderBy: { createdAt: "asc" },
      include: {
        documentos: { select: { recibido: true } },
        obra: { select: { nombre: true, cliente: { select: { nombre: true } } } },
      },
    }),
  ]);

  const sinRespuesta = enviados.filter((p) => requiereSeguimiento(p, hoy)).slice(0, MAX_POR_BLOQUE);
  const grupos = agruparCaducidades(caducidades, hoy);
  const avisos = [...grupos.vencidas, ...grupos.proximas].slice(0, MAX_POR_BLOQUE);
  const incompletos = expedientes
    .filter((e) => !progreso(e.documentos).completo)
    .slice(0, MAX_POR_BLOQUE);

  return (
    <div className="space-y-6">
      <h1 className={TITULO}>Inicio</h1>

      <div className="grid gap-4 lg:grid-cols-3">
        <Bloque titulo="Presupuestos sin respuesta" verTodo="/dashboard/presupuestos?estado=ENVIADO" vacio={sinRespuesta.length === 0}>
          <ul className="space-y-2">
            {sinRespuesta.map((p) => (
              <li key={p.id} className="text-sm">
                <Link href={`/dashboard/presupuestos/${p.id}`} className="font-medium text-slate-900 hover:underline">
                  {p.referencia ?? "Sin referencia"}
                </Link>{" "}
                <span className="text-slate-600">
                  · {p.obra.cliente.nombre} · {formatearEuros(calcularTotales(p.baseCentimos, p.ivaPorcentaje).totalCentimos)}
                </span>{" "}
                <Etiqueta tono="ambar">{diasSinRespuesta(p, hoy)} días</Etiqueta>
              </li>
            ))}
          </ul>
        </Bloque>

        <Bloque titulo="Caducidades" verTodo="/dashboard/caducidades" vacio={avisos.length === 0}>
          <ul className="space-y-2">
            {avisos.map((c) => (
              <li key={c.id} className="text-sm">
                <Link href={`/dashboard/caducidades/${c.id}/editar`} className="font-medium text-slate-900 hover:underline">
                  {c.titulo}
                </Link>{" "}
                <span className="text-slate-600">
                  · {ETIQUETAS_TIPO_CADUCIDAD[c.tipo]} · {formatearFecha(c.fechaVencimiento)}
                </span>{" "}
                <Etiqueta tono={c.diasRestantes < 0 ? "rojo" : "ambar"}>
                  {c.diasRestantes < 0 ? "Vencida" : c.diasRestantes === 0 ? "Hoy" : `${c.diasRestantes} días`}
                </Etiqueta>
              </li>
            ))}
          </ul>
        </Bloque>

        <Bloque titulo="Legalizaciones pendientes" verTodo="/dashboard/legalizaciones" vacio={incompletos.length === 0}>
          <ul className="space-y-2">
            {incompletos.map((e) => {
              const avance = progreso(e.documentos);
              return (
                <li key={e.id} className="text-sm">
                  <Link href={`/dashboard/legalizaciones/${e.id}`} className="font-medium text-slate-900 hover:underline">
                    {e.obra.nombre}
                  </Link>{" "}
                  <span className="text-slate-600">
                    · {ETIQUETAS_TIPO_INSTALACION[e.tipoInstalacion]} · {e.obra.cliente.nombre}
                  </span>{" "}
                  <Etiqueta tono="ambar">
                    {avance.recibidos}/{avance.total}
                  </Etiqueta>
                </li>
              );
            })}
          </ul>
        </Bloque>
      </div>
    </div>
  );
}
