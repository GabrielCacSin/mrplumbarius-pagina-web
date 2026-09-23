"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { hoyMadrid, parseFecha } from "@/lib/domain/fechas";
import { valoresDe } from "@/lib/formularios";
import { requireUser } from "@/lib/guard";
import { erroresPorCampo } from "@/lib/validation/comunes";
import { esquemaGasto, type DatosGasto } from "@/lib/validation/gasto";
import type { EstadoForm } from "../_components/estado-form";

function paraGuardar(datos: DatosGasto) {
  return {
    obraId: datos.obraId,
    proveedorId: datos.proveedorId ?? null,
    concepto: datos.concepto,
    categoria: datos.categoria,
    tipoDocumento: datos.tipoDocumento,
    referenciaDocumento: datos.referenciaDocumento ?? null,
    fecha: datos.fecha,
    baseCentimos: datos.base,
    ivaPorcentaje: datos.ivaPorcentaje,
    vencimientoPago: datos.vencimientoPago ?? null,
    fechaPago: datos.fechaPago ?? null,
    notas: datos.notas ?? null,
  };
}

async function comprobarGasto(
  datos: DatosGasto,
  excluirId?: string,
): Promise<Record<string, string[]> | null> {
  const obra = await prisma.obra.findUnique({ where: { id: datos.obraId }, select: { id: true } });
  if (!obra) return { obraId: ["La obra no existe"] };

  if (datos.proveedorId) {
    const proveedor = await prisma.proveedor.findUnique({ where: { id: datos.proveedorId }, select: { id: true } });
    if (!proveedor) return { proveedorId: ["El proveedor no existe"] };

    if (datos.referenciaDocumento) {
      const repetido = await prisma.gasto.findFirst({
        where: {
          proveedorId: datos.proveedorId,
          tipoDocumento: datos.tipoDocumento,
          referenciaDocumento: datos.referenciaDocumento,
          ...(excluirId ? { NOT: { id: excluirId } } : {}),
        },
        select: { id: true },
      });
      if (repetido) {
        return {
          referenciaDocumento: ["Ya existe un gasto con ese proveedor, tipo de documento y referencia"],
        };
      }
    }
  }
  return null;
}

function revalidarGastos(obraId: string) {
  revalidatePath("/dashboard/gastos");
  revalidatePath(`/dashboard/obras/${obraId}`);
  revalidatePath("/dashboard/cobros");
  revalidatePath("/dashboard");
}

function destino(valores: Record<string, string>, obraId: string): string {
  return valores.volverA === "obra" ? `/dashboard/obras/${obraId}` : "/dashboard/gastos";
}

export async function crearGastoAction(_estado: EstadoForm, formData: FormData): Promise<EstadoForm> {
  await requireUser();

  const valores = valoresDe(formData);
  const resultado = esquemaGasto.safeParse(valores);
  if (!resultado.success) {
    return { errores: erroresPorCampo(resultado.error), valores };
  }

  const conflicto = await comprobarGasto(resultado.data);
  if (conflicto) return { errores: conflicto, valores };

  await prisma.gasto.create({ data: paraGuardar(resultado.data) });
  revalidarGastos(resultado.data.obraId);
  redirect(destino(valores, resultado.data.obraId));
}

export async function actualizarGastoAction(
  id: string,
  _estado: EstadoForm,
  formData: FormData,
): Promise<EstadoForm> {
  await requireUser();

  const valores = valoresDe(formData);
  const resultado = esquemaGasto.safeParse(valores);
  if (!resultado.success) {
    return { errores: erroresPorCampo(resultado.error), valores };
  }

  const conflicto = await comprobarGasto(resultado.data, id);
  if (conflicto) return { errores: conflicto, valores };

  const anterior = await prisma.gasto.findUnique({ where: { id }, select: { obraId: true } });
  await prisma.gasto.update({ where: { id }, data: paraGuardar(resultado.data) });
  revalidarGastos(resultado.data.obraId);
  if (anterior && anterior.obraId !== resultado.data.obraId) revalidatePath(`/dashboard/obras/${anterior.obraId}`);
  redirect(destino(valores, resultado.data.obraId));
}

export async function marcarGastoPagadoAction(id: string, pagado: boolean, formData: FormData) {
  await requireUser();

  const textoFecha = formData.get("fecha");
  const fecha = (typeof textoFecha === "string" && parseFecha(textoFecha)) || hoyMadrid();

  const gasto = await prisma.gasto.update({
    where: { id },
    data: { fechaPago: pagado ? fecha : null },
    select: { obraId: true },
  });
  revalidarGastos(gasto.obraId);
}

export async function eliminarGastoAction(id: string) {
  await requireUser();

  const gasto = await prisma.gasto.findUnique({ where: { id }, select: { obraId: true } });
  if (!gasto) redirect("/dashboard/gastos");
  await prisma.gasto.delete({ where: { id } });
  revalidarGastos(gasto.obraId);
  redirect("/dashboard/gastos");
}
