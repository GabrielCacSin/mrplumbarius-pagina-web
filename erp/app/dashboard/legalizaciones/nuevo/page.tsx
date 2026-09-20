import { prisma } from "@/lib/db";
import { TITULO } from "../../_components/estilos";
import { crearExpedienteAction } from "../actions";
import { ExpedienteForm } from "../expediente-form";

export default async function NuevoExpedientePage(props: PageProps<"/dashboard/legalizaciones/nuevo">) {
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
      <h1 className={TITULO}>Nuevo expediente de legalización</h1>
      <ExpedienteForm
        modo="crear"
        accion={crearExpedienteAction}
        textoBoton="Crear expediente"
        obras={obras.map((o) => ({ id: o.id, etiqueta: `${o.nombre} — ${o.cliente.nombre}` }))}
        inicial={{ obraId, tipoInstalacion: "GAS" }}
      />
    </div>
  );
}
