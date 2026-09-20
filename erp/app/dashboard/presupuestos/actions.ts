"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { hoyMadrid, parseFecha, sumarDias } from "@/lib/domain/fechas";
import { aplicarTransicion, obraTrasAceptar } from "@/lib/domain/presupuesto";
import { ESTADOS_PRESUPUESTO } from "@/lib/enums";
import { valoresDe } from "@/lib/formularios";
import { requireUser } from "@/lib/guard";
import { erroresPorCampo } from "@/lib/validation/comunes";
import { esquemaPresupuesto, type DatosPresupuesto } from "@/lib/validation/presupuesto";
import type { EstadoForm } from "../_components/estado-form";

function paraGuardar(datos: DatosPresupuesto) {
  return {
    obraId: datos.obraId,
    referencia: datos.referencia ?? null,
    fechaEmision: datos.fechaEmision,
    validezDias: datos.validezDias,
    validoHasta: sumarDias(datos.fechaEmision, datos.validezDias),
    baseCentimos: datos.base,
    ivaPorcentaje: datos.ivaPorcentaje,
    justificanteIva10: datos.justificanteIva10,
    notas: datos.notas ?? null,
  };
}

async function comprobarReferenciaYObra(
  datos: DatosPresupuesto,
  excluirId?: string,
): Promise<Record<string, string[]> | null> {
  const obra = await prisma.obra.findUnique({ where: { id: datos.obraId }, select: { id: true } });
  if (!obra) return { obraId: ["La obra no existe"] };

  if (datos.referencia) {
    const repetido = await prisma.presupuesto.findFirst({
      where: { referencia: datos.referencia, ...(excluirId ? { NOT: { id: excluirId } } : {}) },
      select: { id: true },
    });
    if (repetido) return { referencia: ["Ya existe un presupuesto con esa referencia"] };
  }
  return null;
}

export async function crearPresupuestoAction(
  _estado: EstadoForm,
  formData: FormData,
): Promise<EstadoForm> {
  const usuario = await requireUser();

  const valores = valoresDe(formData);
  const resultado = esquemaPresupuesto.safeParse(valores);
  if (!resultado.success) {
    return { errores: erroresPorCampo(resultado.error), valores };
  }

  const conflicto = await comprobarReferenciaYObra(resultado.data);
  if (conflicto) return { errores: conflicto, valores };

  const presupuesto = await prisma.presupuesto.create({
    data: { ...paraGuardar(resultado.data), creadoPorId: usuario.userId },
  });
  revalidatePath("/dashboard/presupuestos");
  revalidatePath(`/dashboard/obras/${presupuesto.obraId}`);
  redirect(`/dashboard/presupuestos/${presupuesto.id}`);
}

export async function actualizarPresupuestoAction(
  id: string,
  _estado: EstadoForm,
  formData: FormData,
): Promise<EstadoForm> {
  await requireUser();

  const valores = valoresDe(formData);
  const resultado = esquemaPresupuesto.safeParse(valores);
  if (!resultado.success) {
    return { errores: erroresPorCampo(resultado.error), valores };
  }

  const conflicto = await comprobarReferenciaYObra(resultado.data, id);
  if (conflicto) return { errores: conflicto, valores };

  const presupuesto = await prisma.presupuesto.update({
    where: { id },
    data: paraGuardar(resultado.data),
  });
  revalidatePath("/dashboard/presupuestos");
  revalidatePath(`/dashboard/presupuestos/${id}`);
  revalidatePath(`/dashboard/obras/${presupuesto.obraId}`);
  redirect(`/dashboard/presupuestos/${id}`);
}

const esquemaNuevoEstado = z.enum(ESTADOS_PRESUPUESTO);

export async function cambiarEstadoPresupuestoAction(
  id: string,
  nuevoEstado: string,
  formData: FormData,
) {
  await requireUser();

  const nuevo = esquemaNuevoEstado.safeParse(nuevoEstado);
  if (!nuevo.success) return;

  const presupuesto = await prisma.presupuesto.findUnique({
    where: { id },
    include: { obra: { select: { id: true, estado: true } } },
  });
  if (!presupuesto) return;

  const textoFecha = formData.get("fecha");
  const fecha = (typeof textoFecha === "string" && parseFecha(textoFecha)) || hoyMadrid();

  let cambio;
  try {
    cambio = aplicarTransicion(presupuesto, nuevo.data, fecha);
  } catch {
    return;
  }

  await prisma.$transaction(async (tx) => {
    await tx.presupuesto.update({ where: { id }, data: cambio });
    if (nuevo.data === "ACEPTADO") {
      const estadoObra = obraTrasAceptar(presupuesto.obra.estado);
      if (estadoObra !== presupuesto.obra.estado) {
        await tx.obra.update({ where: { id: presupuesto.obra.id }, data: { estado: estadoObra } });
      }
    }
  });

  revalidatePath("/dashboard/presupuestos");
  revalidatePath(`/dashboard/presupuestos/${id}`);
  revalidatePath(`/dashboard/obras/${presupuesto.obra.id}`);
  revalidatePath("/dashboard");
}
