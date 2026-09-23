import Link from "next/link";
import { prisma } from "@/lib/db";
import { calcularTotales, formatearEuros } from "@/lib/domain/dinero";
import { formatearFecha, hoyMadrid } from "@/lib/domain/fechas";
import { sumarCentimos } from "@/lib/domain/margen";
import { agruparVencimientos, estadoVencimiento } from "@/lib/domain/pagos";
import { EstadoVencimientoEtiqueta } from "../_components/estados";
import { BOTON_PRIMARIO, BOTON_SECUNDARIO, SUBTITULO, TARJETA, TEXTO_SECUNDARIO, TITULO, TITULO_TARJETA } from "../_components/estilos";
import { marcarGastoPagadoAction } from "../gastos/actions";
import { marcarCobroAction } from "./actions";

type Fila = {
  id: string;
  titulo: string;
  detalle: string;
  importeCentimos: number;
  vencimiento: Date | null;
  pagadoEl: Date | null;
  editarHref: string;
  accion: (formData: FormData) => Promise<void>;
};

function Seccion({
  titulo,
  ariaLabel,
  filas,
  hoy,
  pagadoTexto,
  textoBoton,
  vacio,
}: {
  titulo: string;
  ariaLabel: string;
  filas: Fila[];
  hoy: Date;
  pagadoTexto: "Pagado" | "Cobrado";
  textoBoton: string;
  vacio: string;
}) {
  const grupos = agruparVencimientos(filas, hoy);
  const bloques = [
    { clave: "vencidos", titulo: "Vencidos", items: grupos.vencidos },
    { clave: "proximos", titulo: "Próximos 7 días", items: grupos.proximos },
    { clave: "otros", titulo: "Más adelante o sin fecha", items: grupos.otros },
  ];
  const total = sumarCentimos(filas.map((f) => f.importeCentimos));

  return (
    <section className="space-y-4" aria-label={ariaLabel}>
      <div className="flex flex-wrap items-baseline gap-3">
        <h2 className={SUBTITULO}>{titulo}</h2>
        {filas.length > 0 && (
          <span className="text-base text-slate-800">
            {filas.length === 1 ? "1 pendiente" : `${filas.length} pendientes`} · <strong>{formatearEuros(total)}</strong>
          </span>
        )}
      </div>

      {filas.length === 0 && <p className={TEXTO_SECUNDARIO}>{vacio}</p>}

      {bloques
        .filter((b) => b.items.length > 0)
        .map((b) => (
          <div key={b.clave} className="space-y-2">
            <h3 className="text-base font-semibold text-slate-800">
              {b.titulo} <span className="font-normal text-slate-600">({b.items.length})</span>
            </h3>
            <ul className="space-y-2">
              {b.items.map((fila) => (
                <li key={fila.id} className={`${TARJETA} flex flex-wrap items-center justify-between gap-3`}>
                  <div className="space-y-0.5">
                    <Link href={fila.editarHref} className={TITULO_TARJETA}>
                      {fila.titulo}
                    </Link>
                    <p className={TEXTO_SECUNDARIO}>{fila.detalle}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-lg font-bold text-slate-900">{formatearEuros(fila.importeCentimos)}</span>
                    <EstadoVencimientoEtiqueta
                      estado={estadoVencimiento(fila, hoy)}
                      dias={fila.dias}
                      pagadoTexto={pagadoTexto}
                    />
                    <form action={fila.accion}>
                      <button type="submit" className={BOTON_SECUNDARIO}>
                        {textoBoton}
                      </button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
    </section>
  );
}

export default async function CobrosPage() {
  const hoy = hoyMadrid();

  const [cobros, gastos] = await Promise.all([
    prisma.cobro.findMany({
      where: { fechaCobro: null },
      include: { obra: { select: { nombre: true } } },
    }),
    prisma.gasto.findMany({
      where: { fechaPago: null },
      include: { obra: { select: { nombre: true } }, proveedor: { select: { nombre: true } } },
    }),
  ]);

  const filasCobros: Fila[] = cobros.map((c) => ({
    id: c.id,
    titulo: c.concepto,
    detalle: `${c.obra.nombre}${c.referenciaFactura ? ` · factura ${c.referenciaFactura}` : ""} · vence ${formatearFecha(c.fechaVencimiento)}`,
    importeCentimos: c.importeCentimos,
    vencimiento: c.fechaVencimiento,
    pagadoEl: null,
    editarHref: `/dashboard/cobros/${c.id}/editar`,
    accion: marcarCobroAction.bind(null, c.id, true),
  }));

  const filasPagos: Fila[] = gastos.map((g) => ({
    id: g.id,
    titulo: g.concepto,
    detalle: `${g.obra.nombre}${g.proveedor ? ` · ${g.proveedor.nombre}` : ""}${
      g.vencimientoPago ? ` · vence ${formatearFecha(g.vencimientoPago)}` : " · sin fecha de vencimiento"
    }`,
    importeCentimos: calcularTotales(g.baseCentimos, g.ivaPorcentaje).totalCentimos,
    vencimiento: g.vencimientoPago,
    pagadoEl: null,
    editarHref: `/dashboard/gastos/${g.id}/editar`,
    accion: marcarGastoPagadoAction.bind(null, g.id, true),
  }));

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={TITULO}>Cobros y pagos</h1>
        <Link href="/dashboard/cobros/nuevo" className={BOTON_PRIMARIO}>
          Nuevo cobro
        </Link>
      </div>

      <Seccion
        titulo="Por cobrar"
        ariaLabel="Por cobrar"
        filas={filasCobros}
        hoy={hoy}
        pagadoTexto="Cobrado"
        textoBoton="Marcar cobrado"
        vacio="No hay cobros pendientes. Programa los cobros de cada obra con «Nuevo cobro»."
      />

      <Seccion
        titulo="Por pagar"
        ariaLabel="Por pagar"
        filas={filasPagos}
        hoy={hoy}
        pagadoTexto="Pagado"
        textoBoton="Marcar pagado"
        vacio="No hay gastos pendientes de pago."
      />
    </div>
  );
}
