"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { hoyMadrid, parseFecha } from "@/lib/domain/fechas";
import { aplicarTransicionOferta } from "@/lib/domain/oferta";
import { ESTADOS_OFERTA } from "@/lib/enums";
import { valoresDe } from "@/lib/formularios";
import { requireUser } from "@/lib/guard";
import { erroresPorCampo } from "@/lib/validation/comunes";
import { esquemaOferta, esquemaRecibirOferta, type DatosOferta } from "@/lib/validation/oferta";
import type { EstadoForm } from "../_components/estado-form";

function paraGuardar(datos: DatosOferta) {
  return {
    obraId: datos.obraId,
    proveedorId: datos.proveedorId,
    descripcion: datos.descripcion,
    referencia: datos.referencia ?? null,
    fechaSolicitud: datos.fechaSolicitud,
    notas: datos.notas ?? null,
  };
}

async function comprobarObraYProveedor(datos: DatosOferta): Promise<Record<string, string[]> | null> {
  const [obra, proveedor] = await Promise.all([
    prisma.obra.findUnique({ where: { id: datos.obraId }, select: { id: true } }),
    prisma.proveedor.findUnique({ where: { id: datos.proveedorId }, select: { id: true } }),
  ]);
  if (!obra) return { obraId: ["La obra no existe"] };
  if (!proveedor) return { proveedorId: ["El proveedor no existe"] };
  return null;
}

function revalidarOfertas(obraId: string, id?: string) {
  revalidatePath("/dashboard/ofertas");
  if (id) revalidatePath(`/dashboard/ofertas/${id}`);
  revalidatePath(`/dashboard/obras/${obraId}`);
  revalidatePath("/dashboard");
}

export async function crearOfertaAction(_estado: EstadoForm, formData: FormData): Promise<EstadoForm> {
  await requireUser();

  const valores = valoresDe(formData);
  const resultado = esquemaOferta.safeParse(valores);
  if (!resultado.success) {
    return { errores: erroresPorCampo(resultado.error), valores };
  }

  const conflicto = await comprobarObraYProveedor(resultado.data);
  if (conflicto) return { errores: conflicto, valores };

  const oferta = await prisma.ofertaProveedor.create({ data: paraGuardar(resultado.data) });
  revalidarOfertas(oferta.obraId);
  redirect(`/dashboard/ofertas/${oferta.id}`);
}

export async function actualizarOfertaAction(
  id: string,
  _estado: EstadoForm,
  formData: FormData,
): Promise<EstadoForm> {
  await requireUser();

  const valores = valoresDe(formData);
  const resultado = esquemaOferta.safeParse(valores);
  if (!resultado.success) {
    return { errores: erroresPorCampo(resultado.error), valores };
  }

  const conflicto = await comprobarObraYProveedor(resultado.data);
  if (conflicto) return { errores: conflicto, valores };

  const anterior = await prisma.ofertaProveedor.findUnique({ where: { id }, select: { obraId: true } });
  await prisma.ofertaProveedor.update({ where: { id }, data: paraGuardar(resultado.data) });
  revalidarOfertas(resultado.data.obraId, id);
  if (anterior && anterior.obraId !== resultado.data.obraId) revalidatePath(`/dashboard/obras/${anterior.obraId}`);
  redirect(`/dashboard/ofertas/${id}`);
}

const esquemaNuevoEstado = z.enum(ESTADOS_OFERTA);

export async function cambiarEstadoOfertaAction(id: string, nuevoEstado: string, formData: FormData) {
  await requireUser();

  const nuevo = esquemaNuevoEstado.safeParse(nuevoEstado);
  if (!nuevo.success) return;

  const oferta = await prisma.ofertaProveedor.findUnique({ where: { id } });
  if (!oferta) return;

  const textoFecha = formData.get("fecha");
  const fecha = (typeof textoFecha === "string" && parseFecha(textoFecha)) || hoyMadrid();

  // Al recibirla, el importe llega del formulario; al volver a "recibida" se conserva el que ya tenía.
  let datos: { importeCentimos?: number; validaHasta?: Date } = {};
  const valores = valoresDe(formData);
  if (nuevo.data === "RECIBIDA" && (valores.importe ?? "").trim() !== "") {
    const recibida = esquemaRecibirOferta.safeParse(valores);
    if (!recibida.success) redirect(`/dashboard/ofertas/${id}?error=importe`);
    datos = { importeCentimos: recibida.data.importe, validaHasta: recibida.data.validaHasta };
  }

  let cambio;
  try {
    cambio = aplicarTransicionOferta(oferta, nuevo.data, fecha, datos);
  } catch {
    redirect(`/dashboard/ofertas/${id}?error=importe`);
  }

  await prisma.ofertaProveedor.update({ where: { id }, data: cambio });
  revalidarOfertas(oferta.obraId, id);
  redirect(`/dashboard/ofertas/${id}`);
}

export async function eliminarOfertaAction(id: string) {
  await requireUser();

  const oferta = await prisma.ofertaProveedor.findUnique({ where: { id }, select: { obraId: true } });
  if (!oferta) redirect("/dashboard/ofertas");
  await prisma.ofertaProveedor.delete({ where: { id } });
  revalidarOfertas(oferta.obraId);
  redirect("/dashboard/ofertas");
}
