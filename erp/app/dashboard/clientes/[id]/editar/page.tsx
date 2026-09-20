import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { TITULO } from "../../../_components/estilos";
import { actualizarClienteAction } from "../../actions";
import { ClienteForm } from "../../cliente-form";

export default async function EditarClientePage(props: PageProps<"/dashboard/clientes/[id]/editar">) {
  const { id } = await props.params;
  const cliente = await prisma.cliente.findUnique({ where: { id } });
  if (!cliente) notFound();

  return (
    <div className="space-y-6">
      <h1 className={TITULO}>Editar cliente</h1>
      <ClienteForm
        accion={actualizarClienteAction.bind(null, id)}
        textoBoton="Guardar cambios"
        inicial={{
          tipo: cliente.tipo,
          nombre: cliente.nombre,
          telefono: cliente.telefono ?? "",
          email: cliente.email ?? "",
          direccion: cliente.direccion ?? "",
          localidad: cliente.localidad ?? "",
          notas: cliente.notas ?? "",
        }}
      />
    </div>
  );
}
