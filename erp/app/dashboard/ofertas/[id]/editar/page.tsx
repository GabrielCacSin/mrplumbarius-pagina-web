import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { fechaAInput } from "@/lib/domain/fechas";
import { BOTON_SECUNDARIO, TEXTO_SECUNDARIO, TITULO } from "../../../_components/estilos";
import { actualizarOfertaAction, eliminarOfertaAction } from "../../actions";
import { OfertaForm } from "../../oferta-form";

export default async function EditarOfertaPage(props: PageProps<"/dashboard/ofertas/[id]/editar">) {
  const { id } = await props.params;
  const oferta = await prisma.ofertaProveedor.findUnique({ where: { id } });
  if (!oferta) notFound();

  const [obras, proveedores] = await Promise.all([
    prisma.obra.findMany({
      where: { OR: [{ estado: { not: "CANCELADA" } }, { id: oferta.obraId }] },
      orderBy: { createdAt: "desc" },
      take: 500,
      select: { id: true, nombre: true, cliente: { select: { nombre: true } } },
    }),
    prisma.proveedor.findMany({
      where: { OR: [{ activo: true }, { id: oferta.proveedorId }] },
      orderBy: { nombre: "asc" },
      take: 500,
      select: { id: true, nombre: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className={TITULO}>Editar oferta</h1>
      <OfertaForm
        accion={actualizarOfertaAction.bind(null, id)}
        textoBoton="Guardar cambios"
        obras={obras.map((o) => ({ id: o.id, etiqueta: `${o.nombre} — ${o.cliente.nombre}` }))}
        proveedores={proveedores}
        inicial={{
          obraId: oferta.obraId,
          proveedorId: oferta.proveedorId,
          descripcion: oferta.descripcion,
          fechaSolicitud: fechaAInput(oferta.fechaSolicitud),
          referencia: oferta.referencia ?? "",
          notas: oferta.notas ?? "",
        }}
      />
      <form action={eliminarOfertaAction.bind(null, id)} className="max-w-xl border-t border-slate-300 pt-4">
        <p className={`mb-2 ${TEXTO_SECUNDARIO}`}>Eliminar esta oferta no se puede deshacer.</p>
        <button type="submit" className={BOTON_SECUNDARIO}>
          Eliminar oferta
        </button>
      </form>
    </div>
  );
}
