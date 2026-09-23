"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { hoyMadrid, parseFecha } from "@/lib/domain/fechas";
import { valoresDe } from "@/lib/formularios";
import { requireUser } from "@/lib/guard";
import { erroresPorCampo } from "@/lib/validation/comunes";
import { esquemaCobro, type DatosCobro } from "@/lib/validation/cobro";
import type { EstadoForm } from "../_components/estado-form";

function paraGuardar(datos: DatosCobro) {
  return {
    obraId: datos.obraId,
    presupuestoId: datos.presupuestoId ?? null,
    concepto: datos.concepto,
    importeCentimos: datos.importe,
    fechaVencimiento: datos.fechaVencimiento,
    fechaCobro: datos.fechaCobro ?? null,
    referenciaFactura: datos.referenciaFactura ?? null,
    notas: datos.notas ?? null,
  };
}

async function comprobarCobro(datos: DatosCobro): Promise<Record<string, string[]> | null> {
  const obra = await prisma.obra.findUnique({ where: { id: datos.obraId }, select: { id: true } });
  if (!obra) return { obraId: ["La obra no existe"] };

  if (datos.presupuestoId) {
    const presupuesto = await prisma.presupuesto.findUnique({
      where: { id: datos.presupuestoId },
      select: { obraId: true },
    });
    if (!presupuesto || presupuesto.obraId !== datos.obraId) {
      return { presupuestoId: ["El presupuesto no pertenece a esa obra"] };
    }
  }
  return null;
}

function revalidarCobros(obraId: string) {
  revalidatePath("/dashboard/cobros");
  revalidatePath(`/dashboard/obras/${obraId}`);
  revalidatePath("/dashboard");
}

export async function crearCobroAction(_estado: EstadoForm, formData: FormData): Promise<EstadoForm> {
  await requireUser();

  const valores = valoresDe(formData);
  const resultado = esquemaCobro.safeParse(valores);
  if (!resultado.success) {
    return { errores: erroresPorCampo(resultado.error), valores };
  }

  const conflicto = await comprobarCobro(resultado.data);
  if (conflicto) return { errores: conflicto, valores };

  await prisma.cobro.create({ data: paraGuardar(resultado.data) });
  revalidarCobros(resultado.data.obraId);
  redirect(valores.volverA === "obra" ? `/dashboard/obras/${resultado.data.obraId}` : "/dashboard/cobros");
}

export async function actualizarCobroAction(
  id: string,
  _estado: EstadoForm,
  formData: FormData,
): Promise<EstadoForm> {
  await requireUser();

  const valores = valoresDe(formData);
  const resultado = esquemaCobro.safeParse(valores);
  if (!resultado.success) {
    return { errores: erroresPorCampo(resultado.error), valores };
  }

  const conflicto = await comprobarCobro(resultado.data);
  if (conflicto) return { errores: conflicto, valores };

  const anterior = await prisma.cobro.findUnique({ where: { id }, select: { obraId: true } });
  await prisma.cobro.update({ where: { id }, data: paraGuardar(resultado.data) });
  revalidarCobros(resultado.data.obraId);
  if (anterior && anterior.obraId !== resultado.data.obraId) revalidatePath(`/dashboard/obras/${anterior.obraId}`);
  redirect(valores.volverA === "obra" ? `/dashboard/obras/${resultado.data.obraId}` : "/dashboard/cobros");
}

export async function marcarCobroAction(id: string, cobrado: boolean, formData: FormData) {
  await requireUser();

  const textoFecha = formData.get("fecha");
  const fecha = (typeof textoFecha === "string" && parseFecha(textoFecha)) || hoyMadrid();

  const cobro = await prisma.cobro.update({
    where: { id },
    data: { fechaCobro: cobrado ? fecha : null },
    select: { obraId: true },
  });
  revalidarCobros(cobro.obraId);
}

export async function eliminarCobroAction(id: string) {
  await requireUser();

  const cobro = await prisma.cobro.findUnique({ where: { id }, select: { obraId: true } });
  if (!cobro) redirect("/dashboard/cobros");
  await prisma.cobro.delete({ where: { id } });
  revalidarCobros(cobro.obraId);
  redirect("/dashboard/cobros");
}
