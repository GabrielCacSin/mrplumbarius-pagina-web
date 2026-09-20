import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { fechaAInput } from "@/lib/domain/fechas";
import { BOTON_SECUNDARIO, TITULO } from "../../../_components/estilos";
import { actualizarCaducidadAction, eliminarCaducidadAction } from "../../actions";
import { CaducidadForm } from "../../caducidad-form";

export default async function EditarCaducidadPage(props: PageProps<"/dashboard/caducidades/[id]/editar">) {
  const { id } = await props.params;
  const caducidad = await prisma.caducidad.findUnique({ where: { id } });
  if (!caducidad) notFound();

  return (
    <div className="space-y-6">
      <h1 className={TITULO}>Editar caducidad</h1>
      <p className="text-sm text-slate-600">
        Para renovar, cambia la fecha de vencimiento y guarda.
      </p>
      <CaducidadForm
        accion={actualizarCaducidadAction.bind(null, id)}
        textoBoton="Guardar cambios"
        inicial={{
          tipo: caducidad.tipo,
          titulo: caducidad.titulo,
          responsable: caducidad.responsable ?? "",
          fechaVencimiento: fechaAInput(caducidad.fechaVencimiento),
          avisoDias: String(caducidad.avisoDias),
          notas: caducidad.notas ?? "",
        }}
      />
      <form action={eliminarCaducidadAction.bind(null, id)} className="max-w-xl border-t border-slate-300 pt-4">
        <p className="mb-2 text-sm text-slate-600">Eliminar esta caducidad no se puede deshacer.</p>
        <button type="submit" className={BOTON_SECUNDARIO}>
          Eliminar caducidad
        </button>
      </form>
    </div>
  );
}
