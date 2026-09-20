import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { fechaAInput } from "@/lib/domain/fechas";
import { TITULO } from "../../../_components/estilos";
import { actualizarObraAction } from "../../actions";
import { ObraForm } from "../../obra-form";

export default async function EditarObraPage(props: PageProps<"/dashboard/obras/[id]/editar">) {
  const { id } = await props.params;
  const obra = await prisma.obra.findUnique({ where: { id } });
  if (!obra) notFound();

  const clientes = await prisma.cliente.findMany({
    where: { OR: [{ activo: true }, { id: obra.clienteId }] },
    orderBy: { nombre: "asc" },
    select: { id: true, nombre: true },
    take: 1000,
  });

  return (
    <div className="space-y-6">
      <h1 className={TITULO}>Editar obra</h1>
      <ObraForm
        accion={actualizarObraAction.bind(null, id)}
        textoBoton="Guardar cambios"
        clientes={clientes}
        inicial={{
          clienteId: obra.clienteId,
          nombre: obra.nombre,
          direccion: obra.direccion ?? "",
          localidad: obra.localidad ?? "",
          tipo: obra.tipo,
          estado: obra.estado,
          fechaInicio: obra.fechaInicio ? fechaAInput(obra.fechaInicio) : "",
          fechaFin: obra.fechaFin ? fechaAInput(obra.fechaFin) : "",
          notas: obra.notas ?? "",
        }}
      />
    </div>
  );
}
