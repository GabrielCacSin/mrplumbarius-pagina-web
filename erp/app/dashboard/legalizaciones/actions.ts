"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { documentosRequeridos } from "@/lib/domain/expediente";
import { hoyMadrid } from "@/lib/domain/fechas";
import { valoresDe } from "@/lib/formularios";
import { requireUser } from "@/lib/guard";
import { erroresPorCampo } from "@/lib/validation/comunes";
import { esquemaEdicionExpediente, esquemaNuevoExpediente } from "@/lib/validation/expediente";
import type { EstadoForm } from "../_components/estado-form";

export async function crearExpedienteAction(
  _estado: EstadoForm,
  formData: FormData,
): Promise<EstadoForm> {
  await requireUser();

  const valores = valoresDe(formData);
  const resultado = esquemaNuevoExpediente.safeParse(valores);
  if (!resultado.success) {
    return { errores: erroresPorCampo(resultado.error), valores };
  }
  const datos = resultado.data;

  const obra = await prisma.obra.findUnique({ where: { id: datos.obraId }, select: { id: true } });
  if (!obra) return { errores: { obraId: ["La obra no existe"] }, valores };

  const expediente = await prisma.expediente.create({
    data: {
      obraId: datos.obraId,
      tipoInstalacion: datos.tipoInstalacion,
      asociacion: datos.asociacion ?? null,
      esCampana: datos.esCampana,
      notas: datos.notas ?? null,
      documentos: { create: documentosRequeridos(datos.esCampana).map((tipo) => ({ tipo })) },
    },
  });

  revalidatePath("/dashboard/legalizaciones");
  revalidatePath(`/dashboard/obras/${datos.obraId}`);
  redirect(`/dashboard/legalizaciones/${expediente.id}`);
}

export async function actualizarExpedienteAction(
  id: string,
  _estado: EstadoForm,
  formData: FormData,
): Promise<EstadoForm> {
  await requireUser();

  const valores = valoresDe(formData);
  const resultado = esquemaEdicionExpediente.safeParse(valores);
  if (!resultado.success) {
    return { errores: erroresPorCampo(resultado.error), valores };
  }
  const datos = resultado.data;

  const expediente = await prisma.expediente.update({
    where: { id },
    data: {
      tipoInstalacion: datos.tipoInstalacion,
      estado: datos.estado,
      asociacion: datos.asociacion ?? null,
      notas: datos.notas ?? null,
    },
  });

  revalidatePath("/dashboard/legalizaciones");
  revalidatePath(`/dashboard/legalizaciones/${id}`);
  revalidatePath(`/dashboard/obras/${expediente.obraId}`);
  redirect(`/dashboard/legalizaciones/${id}`);
}

export async function alternarDocumentoAction(documentoId: string) {
  await requireUser();

  const documento = await prisma.expedienteDocumento.findUnique({ where: { id: documentoId } });
  if (!documento) return;

  await prisma.expedienteDocumento.update({
    where: { id: documentoId },
    data: {
      recibido: !documento.recibido,
      fechaRecepcion: documento.recibido ? null : hoyMadrid(),
    },
  });

  revalidatePath(`/dashboard/legalizaciones/${documento.expedienteId}`);
  revalidatePath("/dashboard/legalizaciones");
  revalidatePath("/dashboard");
}
