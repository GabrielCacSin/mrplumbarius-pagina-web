import { prisma } from "@/lib/db";
import { TITULO } from "../../_components/estilos";
import { crearObraAction } from "../actions";
import { ObraForm } from "../obra-form";

export default async function NuevaObraPage(props: PageProps<"/dashboard/obras/nueva">) {
  const parametros = await props.searchParams;
  const clienteId = typeof parametros.clienteId === "string" ? parametros.clienteId : "";

  const clientes = await prisma.cliente.findMany({
    where: { activo: true },
    orderBy: { nombre: "asc" },
    select: { id: true, nombre: true },
    take: 1000,
  });

  return (
    <div className="space-y-6">
      <h1 className={TITULO}>Nueva obra</h1>
      <ObraForm
        accion={crearObraAction}
        textoBoton="Crear obra"
        clientes={clientes}
        inicial={{ clienteId }}
      />
    </div>
  );
}
