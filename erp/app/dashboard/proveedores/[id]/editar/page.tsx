import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { TITULO } from "../../../_components/estilos";
import { actualizarProveedorAction } from "../../actions";
import { ProveedorForm } from "../../proveedor-form";

export default async function EditarProveedorPage(props: PageProps<"/dashboard/proveedores/[id]/editar">) {
  const { id } = await props.params;
  const proveedor = await prisma.proveedor.findUnique({ where: { id } });
  if (!proveedor) notFound();

  return (
    <div className="space-y-6">
      <h1 className={TITULO}>Editar proveedor</h1>
      <ProveedorForm
        accion={actualizarProveedorAction.bind(null, id)}
        textoBoton="Guardar cambios"
        inicial={{
          nombre: proveedor.nombre,
          telefono: proveedor.telefono ?? "",
          email: proveedor.email ?? "",
          notas: proveedor.notas ?? "",
        }}
      />
    </div>
  );
}
