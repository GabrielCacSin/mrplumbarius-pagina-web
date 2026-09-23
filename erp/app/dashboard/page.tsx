import Link from "next/link";
import type { ReactNode } from "react";
import { prisma } from "@/lib/db";
import { agruparCaducidades, textoDias } from "@/lib/domain/caducidad";
import { calcularTotales, formatearEuros } from "@/lib/domain/dinero";
import { progreso } from "@/lib/domain/expediente";
import { diasEntre, formatearFecha, hoyMadrid } from "@/lib/domain/fechas";
import { ingresosAceptados, nivelMargen, sumarCentimos } from "@/lib/domain/margen";
import { requiereSeguimientoOferta } from "@/lib/domain/oferta";
import { agruparVencimientos, estadoVencimiento } from "@/lib/domain/pagos";
import { diasSinRespuesta, requiereSeguimiento } from "@/lib/domain/presupuesto";
import { ETIQUETAS_TIPO_CADUCIDAD, ETIQUETAS_TIPO_INSTALACION } from "@/lib/etiquetas";
import { ENLACE, SUBTITULO, TARJETA, TEXTO_SECUNDARIO, TITULO, TITULO_TARJETA } from "./_components/estilos";
import { EstadoVencimientoEtiqueta } from "./_components/estados";
import { Alerta, Categoria, Progreso } from "./_components/etiqueta";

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
    <section aria-label={titulo} className={`${TARJETA} space-y-4`}>
      <div className="flex items-start justify-between gap-3">
        <h2 className={SUBTITULO}>{titulo}</h2>
        <Link href={verTodo} className={`${ENLACE} shrink-0 text-sm`}>
          Ver todo
        </Link>
      </div>
      {vacio ? <p className={TEXTO_SECUNDARIO}>Nada pendiente.</p> : children}
    </section>
  );
}

export default async function DashboardPage() {
  const hoy = hoyMadrid();

  const [enviados, caducidades, expedientes, cobros, gastosPendientes, ofertasSolicitadas, obrasConDatos] = await Promise.all([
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
    prisma.cobro.findMany({ where: { fechaCobro: null }, include: { obra: { select: { nombre: true } } } }),
    prisma.gasto.findMany({ where: { fechaPago: null }, include: { obra: { select: { nombre: true } } } }),
    prisma.ofertaProveedor.findMany({
      where: { estado: "SOLICITADA" },
      select: { estado: true, fechaSolicitud: true },
    }),
    prisma.obra.findMany({
      where: { OR: [{ presupuestos: { some: { estado: "ACEPTADO" } } }, { gastos: { some: {} } }] },
      select: {
        presupuestos: { select: { estado: true, baseCentimos: true } },
        gastos: { select: { baseCentimos: true } },
      },
    }),
  ]);

  const sinRespuesta = enviados.filter((p) => requiereSeguimiento(p, hoy)).slice(0, MAX_POR_BLOQUE);
  const grupos = agruparCaducidades(caducidades, hoy);
  const avisos = [
    ...grupos.vencidas.map((c) => ({ ...c, nivel: "critica" as const })),
    ...grupos.proximas.map((c) => ({ ...c, nivel: "atencion" as const })),
  ].slice(0, MAX_POR_BLOQUE);
  const incompletos = expedientes
    .filter((e) => !progreso(e.documentos).completo)
    .slice(0, MAX_POR_BLOQUE);

  const movimientos = [
    ...cobros.map((c) => ({
      id: `cobro-${c.id}`,
      tipo: "Cobro" as const,
      titulo: c.concepto,
      obra: c.obra.nombre,
      href: `/dashboard/cobros/${c.id}/editar`,
      importeCentimos: c.importeCentimos,
      vencimiento: c.fechaVencimiento as Date | null,
      pagadoEl: null as Date | null,
    })),
    ...gastosPendientes.map((g) => ({
      id: `gasto-${g.id}`,
      tipo: "Pago" as const,
      titulo: g.concepto,
      obra: g.obra.nombre,
      href: `/dashboard/gastos/${g.id}/editar`,
      importeCentimos: calcularTotales(g.baseCentimos, g.ivaPorcentaje).totalCentimos,
      vencimiento: g.vencimientoPago as Date | null,
      pagadoEl: null as Date | null,
    })),
  ];
  const gruposDinero = agruparVencimientos(movimientos, hoy);
  const avisosDinero = [...gruposDinero.vencidos, ...gruposDinero.proximos].slice(0, MAX_POR_BLOQUE);

  const ofertasSinRespuesta = ofertasSolicitadas.filter((o) => requiereSeguimientoOferta(o, hoy)).length;
  const obrasEnPerdida = obrasConDatos.filter(
    (o) =>
      nivelMargen(ingresosAceptados(o.presupuestos), sumarCentimos(o.gastos.map((g) => g.baseCentimos))) === "perdida",
  ).length;

  return (
    <div className="space-y-6">
      <h1 className={TITULO}>Inicio</h1>

      <div className="grid gap-5 lg:grid-cols-3">
        <Bloque
          titulo="Presupuestos sin respuesta"
          verTodo="/dashboard/presupuestos?estado=ENVIADO"
          vacio={sinRespuesta.length === 0}
        >
          <ul className="space-y-4">
            {sinRespuesta.map((p) => (
              <li key={p.id} className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link href={`/dashboard/presupuestos/${p.id}`} className={TITULO_TARJETA}>
                    {p.referencia ?? "Sin referencia"}
                  </Link>
                  <Alerta nivel="atencion">Sin respuesta {diasSinRespuesta(p, hoy)} días</Alerta>
                </div>
                <p className={TEXTO_SECUNDARIO}>
                  {p.obra.cliente.nombre} — {formatearEuros(calcularTotales(p.baseCentimos, p.ivaPorcentaje).totalCentimos)}
                </p>
              </li>
            ))}
          </ul>
        </Bloque>

        <Bloque titulo="Caducidades" verTodo="/dashboard/caducidades" vacio={avisos.length === 0}>
          <ul className="space-y-4">
            {avisos.map((c) => (
              <li key={c.id} className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link href={`/dashboard/caducidades/${c.id}/editar`} className={TITULO_TARJETA}>
                    {c.titulo}
                  </Link>
                  <Alerta nivel={c.nivel}>{textoDias(c.diasRestantes)}</Alerta>
                </div>
                <p className={TEXTO_SECUNDARIO}>
                  {ETIQUETAS_TIPO_CADUCIDAD[c.tipo]} — {formatearFecha(c.fechaVencimiento)}
                </p>
              </li>
            ))}
          </ul>
        </Bloque>

        <Bloque titulo="Legalizaciones pendientes" verTodo="/dashboard/legalizaciones" vacio={incompletos.length === 0}>
          <ul className="space-y-4">
            {incompletos.map((e) => {
              const avance = progreso(e.documentos);
              return (
                <li key={e.id} className="space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link href={`/dashboard/legalizaciones/${e.id}`} className={TITULO_TARJETA}>
                      {e.obra.nombre}
                    </Link>
                    <Progreso recibidos={avance.recibidos} total={avance.total} />
                  </div>
                  <p className={TEXTO_SECUNDARIO}>
                    {ETIQUETAS_TIPO_INSTALACION[e.tipoInstalacion]} — {e.obra.cliente.nombre}
                  </p>
                </li>
              );
            })}
          </ul>
        </Bloque>

        <Bloque titulo="Cobros y pagos" verTodo="/dashboard/cobros" vacio={avisosDinero.length === 0}>
          <ul className="space-y-4">
            {avisosDinero.map((m) => (
              <li key={m.id} className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link href={m.href} className={TITULO_TARJETA}>
                    {m.titulo}
                  </Link>
                  <EstadoVencimientoEtiqueta
                    estado={estadoVencimiento(m, hoy)}
                    dias={m.vencimiento ? diasEntre(hoy, m.vencimiento) : null}
                    pagadoTexto={m.tipo === "Cobro" ? "Cobrado" : "Pagado"}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Categoria>{m.tipo === "Cobro" ? "Por cobrar" : "Por pagar"}</Categoria>
                  <span className={TEXTO_SECUNDARIO}>
                    {m.obra} — {formatearEuros(m.importeCentimos)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </Bloque>

        <Bloque
          titulo="Compras y márgenes"
          verTodo="/dashboard/gastos"
          vacio={ofertasSinRespuesta === 0 && obrasEnPerdida === 0}
        >
          <ul className="space-y-3">
            {ofertasSinRespuesta > 0 && (
              <li>
                <Link href="/dashboard/ofertas?estado=SOLICITADA" className={`${ENLACE} inline-flex items-center gap-2`}>
                  <Alerta nivel="atencion">
                    {ofertasSinRespuesta === 1
                      ? "1 oferta de proveedor sin respuesta"
                      : `${ofertasSinRespuesta} ofertas de proveedor sin respuesta`}
                  </Alerta>
                </Link>
              </li>
            )}
            {obrasEnPerdida > 0 && (
              <li>
                <Link href="/dashboard/gastos" className={`${ENLACE} inline-flex items-center gap-2`}>
                  <Alerta nivel="critica">
                    {obrasEnPerdida === 1 ? "1 obra con pérdida" : `${obrasEnPerdida} obras con pérdida`}
                  </Alerta>
                </Link>
              </li>
            )}
          </ul>
        </Bloque>
      </div>
    </div>
  );
}
