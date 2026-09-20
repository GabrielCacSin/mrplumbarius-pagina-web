import { prisma } from "@/lib/db";
import { fechaAInput, hoyMadrid } from "@/lib/domain/fechas";
import { TITULO } from "../../_components/estilos";
import { crearPresupuestoAction } from "../actions";
import { PresupuestoForm } from "../presupuesto-form";

export default async function NuevoPresupuestoPage(props: PageProps<"/dashboard/presupuestos/nuevo">) {
  const parametros = await props.searchParams;
  const obraId = typeof parametros.obraId === "string" ? parametros.obraId : "";

  const obras = await prisma.obra.findMany({
    where: { estado: { not: "CANCELADA" } },
    orderBy: { createdAt: "desc" },
    take: 500,
    select: { id: true, nombre: true, cliente: { select: { nombre: true } } },
  });

  return (
    <div className="space-y-6">
      <h1 className={TITULO}>Nuevo presupuesto</h1>
      <PresupuestoForm
        accion={crearPresupuestoAction}
        textoBoton="Crear presupuesto"
        obras={obras.map((o) => ({ id: o.id, etiqueta: `${o.nombre} — ${o.cliente.nombre}` }))}
        inicial={{ obraId, fechaEmision: fechaAInput(hoyMadrid()), validezDias: "30", ivaPorcentaje: "21" }}
      />
    </div>
  );
}
