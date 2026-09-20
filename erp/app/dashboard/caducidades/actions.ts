"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { valoresDe } from "@/lib/formularios";
import { requireUser } from "@/lib/guard";
import { erroresPorCampo } from "@/lib/validation/comunes";
import { esquemaCaducidad, type DatosCaducidad } from "@/lib/validation/caducidad";
import type { EstadoForm } from "../_components/estado-form";

function paraGuardar(datos: DatosCaducidad) {
  return {
    tipo: datos.tipo,
    titulo: datos.titulo,
    responsable: datos.responsable ?? null,
    fechaVencimiento: datos.fechaVencimiento,
    avisoDias: datos.avisoDias,
    notas: datos.notas ?? null,
  };
}

function refrescar() {
  revalidatePath("/dashboard/caducidades");
  revalidatePath("/dashboard");
}

export async function crearCaducidadAction(
  _estado: EstadoForm,
  formData: FormData,
): Promise<EstadoForm> {
  await requireUser();

  const valores = valoresDe(formData);
  const resultado = esquemaCaducidad.safeParse(valores);
  if (!resultado.success) {
    return { errores: erroresPorCampo(resultado.error), valores };
  }

  await prisma.caducidad.create({ data: paraGuardar(resultado.data) });
  refrescar();
  redirect("/dashboard/caducidades");
}

export async function actualizarCaducidadAction(
  id: string,
  _estado: EstadoForm,
  formData: FormData,
): Promise<EstadoForm> {
  await requireUser();

  const valores = valoresDe(formData);
  const resultado = esquemaCaducidad.safeParse(valores);
  if (!resultado.success) {
    return { errores: erroresPorCampo(resultado.error), valores };
  }

  await prisma.caducidad.update({ where: { id }, data: paraGuardar(resultado.data) });
  refrescar();
  redirect("/dashboard/caducidades");
}

export async function eliminarCaducidadAction(id: string) {
  await requireUser();
  await prisma.caducidad.delete({ where: { id } });
  refrescar();
  redirect("/dashboard/caducidades");
}
