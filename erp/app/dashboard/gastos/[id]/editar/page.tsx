import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { centimosAInput } from "@/lib/domain/dinero";
import { fechaAInput } from "@/lib/domain/fechas";
import { BOTON_SECUNDARIO, TEXTO_SECUNDARIO, TITULO } from "../../../_components/estilos";
import { actualizarGastoAction, eliminarGastoAction } from "../../actions";
import { GastoForm } from "../../gasto-form";

export default async function EditarGastoPage(props: PageProps<"/dashboard/gastos/[id]/editar">) {
  const { id } = await props.params;
  const parametros = await props.searchParams;
  const volverA = parametros.volverA === "obra" ? "obra" : "";
  const gasto = await prisma.gasto.findUnique({ where: { id } });
  if (!gasto) notFound();

  const [obras, proveedores] = await Promise.all([
    prisma.obra.findMany({
      where: { OR: [{ estado: { not: "CANCELADA" } }, { id: gasto.obraId }] },
      orderBy: { createdAt: "desc" },
      take: 500,
      select: { id: true, nombre: true, cliente: { select: { nombre: true } } },
    }),
    prisma.proveedor.findMany({
      where: { OR: [{ activo: true }, ...(gasto.proveedorId ? [{ id: gasto.proveedorId }] : [])] },
      orderBy: { nombre: "asc" },
      take: 500,
      select: { id: true, nombre: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className={TITULO}>Editar gasto</h1>
      <GastoForm
        accion={actualizarGastoAction.bind(null, id)}
        textoBoton="Guardar cambios"
        obras={obras.map((o) => ({ id: o.id, etiqueta: `${o.nombre} — ${o.cliente.nombre}` }))}
        proveedores={proveedores}
        inicial={{
          volverA,
          obraId: gasto.obraId,
          proveedorId: gasto.proveedorId ?? "",
          concepto: gasto.concepto,
          categoria: gasto.categoria,
          tipoDocumento: gasto.tipoDocumento,
          referenciaDocumento: gasto.referenciaDocumento ?? "",
          fecha: fechaAInput(gasto.fecha),
          base: centimosAInput(gasto.baseCentimos),
          ivaPorcentaje: String(gasto.ivaPorcentaje),
          vencimientoPago: gasto.vencimientoPago ? fechaAInput(gasto.vencimientoPago) : "",
          fechaPago: gasto.fechaPago ? fechaAInput(gasto.fechaPago) : "",
          notas: gasto.notas ?? "",
        }}
      />
      <form action={eliminarGastoAction.bind(null, id)} className="max-w-xl border-t border-slate-300 pt-4">
        <p className={`mb-2 ${TEXTO_SECUNDARIO}`}>Eliminar este gasto no se puede deshacer.</p>
        <button type="submit" className={BOTON_SECUNDARIO}>
          Eliminar gasto
        </button>
      </form>
    </div>
  );
}
