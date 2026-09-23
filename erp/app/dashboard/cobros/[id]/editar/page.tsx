import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { calcularTotales, centimosAInput, formatearEuros } from "@/lib/domain/dinero";
import { fechaAInput } from "@/lib/domain/fechas";
import { BOTON_SECUNDARIO, TEXTO_SECUNDARIO, TITULO } from "../../../_components/estilos";
import { actualizarCobroAction, eliminarCobroAction } from "../../actions";
import { CobroForm } from "../../cobro-form";

export default async function EditarCobroPage(props: PageProps<"/dashboard/cobros/[id]/editar">) {
  const { id } = await props.params;
  const parametros = await props.searchParams;
  const volverA = parametros.volverA === "obra" ? "obra" : "";
  const cobro = await prisma.cobro.findUnique({ where: { id } });
  if (!cobro) notFound();

  const [obras, presupuestos] = await Promise.all([
    prisma.obra.findMany({
      where: { OR: [{ estado: { not: "CANCELADA" } }, { id: cobro.obraId }] },
      orderBy: { createdAt: "desc" },
      take: 500,
      select: { id: true, nombre: true, cliente: { select: { nombre: true } } },
    }),
    prisma.presupuesto.findMany({
      where: { OR: [{ estado: "ACEPTADO", obra: { estado: { not: "CANCELADA" } } }, { id: cobro.presupuestoId ?? "" }] },
      orderBy: { createdAt: "desc" },
      take: 500,
      select: { id: true, referencia: true, baseCentimos: true, ivaPorcentaje: true, obra: { select: { nombre: true } } },
    }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className={TITULO}>Editar cobro</h1>
      <CobroForm
        accion={actualizarCobroAction.bind(null, id)}
        textoBoton="Guardar cambios"
        obras={obras.map((o) => ({ id: o.id, etiqueta: `${o.nombre} — ${o.cliente.nombre}` }))}
        presupuestos={presupuestos.map((p) => ({
          id: p.id,
          etiqueta: `${p.obra.nombre} — ${p.referencia ?? "Sin referencia"} (${formatearEuros(
            calcularTotales(p.baseCentimos, p.ivaPorcentaje).totalCentimos,
          )})`,
        }))}
        inicial={{
          volverA,
          obraId: cobro.obraId,
          presupuestoId: cobro.presupuestoId ?? "",
          concepto: cobro.concepto,
          importe: centimosAInput(cobro.importeCentimos),
          fechaVencimiento: fechaAInput(cobro.fechaVencimiento),
          fechaCobro: cobro.fechaCobro ? fechaAInput(cobro.fechaCobro) : "",
          referenciaFactura: cobro.referenciaFactura ?? "",
          notas: cobro.notas ?? "",
        }}
      />
      <form action={eliminarCobroAction.bind(null, id)} className="max-w-xl border-t border-slate-300 pt-4">
        <p className={`mb-2 ${TEXTO_SECUNDARIO}`}>Eliminar este cobro no se puede deshacer.</p>
        <button type="submit" className={BOTON_SECUNDARIO}>
          Eliminar cobro
        </button>
      </form>
    </div>
  );
}
