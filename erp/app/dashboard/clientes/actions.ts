"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/guard";
import { buscarDuplicados, normalizarEmail, normalizarTelefono } from "@/lib/domain/duplicados";
import { erroresPorCampo } from "@/lib/validation/comunes";
import { esquemaCliente, type DatosCliente } from "@/lib/validation/cliente";
import type { EstadoForm } from "../_components/estado-form";

export type EstadoClienteForm = EstadoForm & {
  duplicados?: {
    id: string;
    nombre: string;
    telefono: string | null;
    email: string | null;
    motivos: string[];
  }[];
};

function valoresDe(formData: FormData): Record<string, string> {
  const valores: Record<string, string> = {};
  for (const [clave, valor] of formData.entries()) {
    if (typeof valor === "string" && !clave.startsWith("$ACTION")) valores[clave] = valor;
  }
  return valores;
}

function paraGuardar(datos: DatosCliente) {
  return {
    tipo: datos.tipo,
    nombre: datos.nombre,
    telefono: normalizarTelefono(datos.telefono),
    email: normalizarEmail(datos.email),
    direccion: datos.direccion ?? null,
    localidad: datos.localidad ?? null,
    notas: datos.notas ?? null,
  };
}

export async function crearClienteAction(
  _estado: EstadoClienteForm,
  formData: FormData,
): Promise<EstadoClienteForm> {
  await requireUser();

  const valores = valoresDe(formData);
  const resultado = esquemaCliente.safeParse(valores);
  if (!resultado.success) {
    return { errores: erroresPorCampo(resultado.error), valores };
  }
  const datos = paraGuardar(resultado.data);

  if (formData.get("confirmarDuplicado") !== "on") {
    const posibles = await prisma.cliente.findMany({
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

  const cliente = await prisma.cliente.create({ data: datos });
  revalidatePath("/dashboard/clientes");
  redirect(`/dashboard/clientes/${cliente.id}`);
}

export async function actualizarClienteAction(
  id: string,
  _estado: EstadoClienteForm,
  formData: FormData,
): Promise<EstadoClienteForm> {
  await requireUser();

  const valores = valoresDe(formData);
  const resultado = esquemaCliente.safeParse(valores);
  if (!resultado.success) {
    return { errores: erroresPorCampo(resultado.error), valores };
  }

  await prisma.cliente.update({ where: { id }, data: paraGuardar(resultado.data) });
  revalidatePath("/dashboard/clientes");
  revalidatePath(`/dashboard/clientes/${id}`);
  redirect(`/dashboard/clientes/${id}`);
}

export async function cambiarActivoClienteAction(id: string, activo: boolean) {
  await requireUser();
  await prisma.cliente.update({ where: { id }, data: { activo } });
  revalidatePath("/dashboard/clientes");
  revalidatePath(`/dashboard/clientes/${id}`);
  redirect(activo ? `/dashboard/clientes/${id}` : "/dashboard/clientes");
}
