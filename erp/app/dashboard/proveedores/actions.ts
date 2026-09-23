"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { buscarDuplicados, normalizarEmail, normalizarTelefono } from "@/lib/domain/duplicados";
import { valoresDe } from "@/lib/formularios";
import { requireUser } from "@/lib/guard";
import { erroresPorCampo } from "@/lib/validation/comunes";
import { esquemaProveedor, type DatosProveedor } from "@/lib/validation/proveedor";
import type { EstadoForm } from "../_components/estado-form";

export type EstadoProveedorForm = EstadoForm & {
  duplicados?: {
    id: string;
    nombre: string;
    telefono: string | null;
    email: string | null;
    motivos: string[];
  }[];
};

function paraGuardar(datos: DatosProveedor) {
  return {
    nombre: datos.nombre,
    telefono: normalizarTelefono(datos.telefono),
    email: normalizarEmail(datos.email),
    notas: datos.notas ?? null,
  };
}

export async function crearProveedorAction(
  _estado: EstadoProveedorForm,
  formData: FormData,
): Promise<EstadoProveedorForm> {
  await requireUser();

  const valores = valoresDe(formData);
  const resultado = esquemaProveedor.safeParse(valores);
  if (!resultado.success) {
    return { errores: erroresPorCampo(resultado.error), valores };
  }
  const datos = paraGuardar(resultado.data);

  if (formData.get("confirmarDuplicado") !== "on") {
    const posibles = await prisma.proveedor.findMany({
      where: {
        activo: true,
        OR: [
          ...(datos.telefono ? [{ telefono: datos.telefono }] : []),
          ...(datos.email ? [{ email: datos.email }] : []),
          { nombre: datos.nombre },
        ],
      },
      select: { id: true, nombre: true, telefono: true, email: true },
    });
    const coincidencias = buscarDuplicados(
      { nombre: datos.nombre, telefono: datos.telefono, email: datos.email },
      posibles,
    );
    if (coincidencias.length > 0) {
      return {
        valores,
        duplicados: coincidencias.map((c) => ({
          id: c.existente.id!,
          nombre: c.existente.nombre,
          telefono: c.existente.telefono,
          email: c.existente.email,
          motivos: c.motivos,
        })),
      };
    }
  }

  const proveedor = await prisma.proveedor.create({ data: datos });
  revalidatePath("/dashboard/proveedores");
  redirect(`/dashboard/proveedores/${proveedor.id}`);
}

export async function actualizarProveedorAction(
  id: string,
  _estado: EstadoProveedorForm,
  formData: FormData,
): Promise<EstadoProveedorForm> {
  await requireUser();

  const valores = valoresDe(formData);
  const resultado = esquemaProveedor.safeParse(valores);
  if (!resultado.success) {
    return { errores: erroresPorCampo(resultado.error), valores };
  }

  await prisma.proveedor.update({ where: { id }, data: paraGuardar(resultado.data) });
  revalidatePath("/dashboard/proveedores");
  revalidatePath(`/dashboard/proveedores/${id}`);
  redirect(`/dashboard/proveedores/${id}`);
}

export async function cambiarActivoProveedorAction(id: string, activo: boolean) {
  await requireUser();
  await prisma.proveedor.update({ where: { id }, data: { activo } });
  revalidatePath("/dashboard/proveedores");
  revalidatePath(`/dashboard/proveedores/${id}`);
  redirect(activo ? `/dashboard/proveedores/${id}` : "/dashboard/proveedores");
}
