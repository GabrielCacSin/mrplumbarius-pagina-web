"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/guard";
import { ESTADOS_OBRA } from "@/lib/enums";
import { erroresPorCampo } from "@/lib/validation/comunes";
import { esquemaObra, type DatosObra } from "@/lib/validation/obra";
import type { EstadoForm } from "../_components/estado-form";

function valoresDe(formData: FormData): Record<string, string> {
  const valores: Record<string, string> = {};
  for (const [clave, valor] of formData.entries()) {
    if (typeof valor === "string" && !clave.startsWith("$ACTION")) valores[clave] = valor;
  }
  return valores;
}

function paraGuardar(datos: DatosObra) {
  return {
    clienteId: datos.clienteId,
    nombre: datos.nombre,
    direccion: datos.direccion ?? null,
    localidad: datos.localidad ?? null,
    tipo: datos.tipo,
    estado: datos.estado,
    fechaInicio: datos.fechaInicio ?? null,
    fechaFin: datos.fechaFin ?? null,
    notas: datos.notas ?? null,
  };
}

export async function crearObraAction(
  _estado: EstadoForm,
  formData: FormData,
): Promise<EstadoForm> {
  await requireUser();

  const valores = valoresDe(formData);
  const resultado = esquemaObra.safeParse(valores);
  if (!resultado.success) {
    return { errores: erroresPorCampo(resultado.error), valores };
  }

  const cliente = await prisma.cliente.findUnique({ where: { id: resultado.data.clienteId } });
  if (!cliente) {
    return { errores: { clienteId: ["El cliente no existe"] }, valores };
  }

  const obra = await prisma.obra.create({ data: paraGuardar(resultado.data) });
  revalidatePath("/dashboard/obras");
  revalidatePath(`/dashboard/clientes/${obra.clienteId}`);
  redirect(`/dashboard/obras/${obra.id}`);
}

export async function actualizarObraAction(
  id: string,
  _estado: EstadoForm,
  formData: FormData,
): Promise<EstadoForm> {
  await requireUser();

  const valores = valoresDe(formData);
  const resultado = esquemaObra.safeParse(valores);
  if (!resultado.success) {
    return { errores: erroresPorCampo(resultado.error), valores };
  }

  const obra = await prisma.obra.update({ where: { id }, data: paraGuardar(resultado.data) });
  revalidatePath("/dashboard/obras");
  revalidatePath(`/dashboard/obras/${id}`);
  revalidatePath(`/dashboard/clientes/${obra.clienteId}`);
  redirect(`/dashboard/obras/${id}`);
}

const esquemaEstado = z.enum(ESTADOS_OBRA);

export async function cambiarEstadoObraAction(id: string, formData: FormData) {
  await requireUser();

  const estado = esquemaEstado.safeParse(formData.get("estado"));
  if (!estado.success) return;

  await prisma.obra.update({ where: { id }, data: { estado: estado.data } });
  revalidatePath("/dashboard/obras");
  revalidatePath(`/dashboard/obras/${id}`);
}
