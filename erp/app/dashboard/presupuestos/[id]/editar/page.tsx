import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatearEuros } from "@/lib/domain/dinero";
import { fechaAInput } from "@/lib/domain/fechas";
import { TITULO } from "../../../_components/estilos";
import { actualizarPresupuestoAction } from "../../actions";
import { PresupuestoForm } from "../../presupuesto-form";

export default async function EditarPresupuestoPage(props: PageProps<"/dashboard/presupuestos/[id]/editar">) {
  const { id } = await props.params;
  const presupuesto = await prisma.presupuesto.findUnique({ where: { id } });
  if (!presupuesto) notFound();

  const obras = await prisma.obra.findMany({
    where: { OR: [{ estado: { not: "CANCELADA" } }, { id: presupuesto.obraId }] },
    orderBy: { createdAt: "desc" },
    take: 500,
    select: { id: true, nombre: true, cliente: { select: { nombre: true } } },
  });

  // Se muestra con coma decimal y sin símbolo para que se pueda volver a editar tal cual.
  const base = formatearEuros(presupuesto.baseCentimos).replace(/[\s€.]/g, "");

  return (
    <div className="space-y-6">
      <h1 className={TITULO}>Editar presupuesto</h1>
      <PresupuestoForm
        accion={actualizarPresupuestoAction.bind(null, id)}
        textoBoton="Guardar cambios"
        obras={obras.map((o) => ({ id: o.id, etiqueta: `${o.nombre} — ${o.cliente.nombre}` }))}
        inicial={{
          obraId: presupuesto.obraId,
          referencia: presupuesto.referencia ?? "",
          fechaEmision: fechaAInput(presupuesto.fechaEmision),
          validezDias: String(presupuesto.validezDias),
          base,
          ivaPorcentaje: String(presupuesto.ivaPorcentaje),
          justificanteIva10: presupuesto.justificanteIva10 ? "on" : "",
          notas: presupuesto.notas ?? "",
        }}
      />
    </div>
  );
}
