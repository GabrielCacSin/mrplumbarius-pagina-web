"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import {
  clasificarFilas,
  decodificarCsv,
  parsearCsvClientes,
  type FilaClasificada,
} from "@/lib/domain/csv-clientes";
import { requireUser } from "@/lib/guard";
import { esquemaFilasImportacion } from "@/lib/validation/importacion";

const MAX_BYTES_CSV = 2 * 1024 * 1024;

export type EstadoImportacion = {
  error?: string;
  vista?: {
    filas: FilaClasificada[];
    invalidas: { numeroLinea: number; motivo: string }[];
    cabecerasNoReconocidas: string[];
    payload: string;
  };
};

export async function previsualizarImportacionAction(
  _estado: EstadoImportacion,
  formData: FormData,
): Promise<EstadoImportacion> {
  await requireUser();

  const archivo = formData.get("archivo");
  if (!(archivo instanceof File) || archivo.size === 0) {
    return { error: "Elige un archivo CSV." };
  }
  if (archivo.size > MAX_BYTES_CSV) {
    return { error: "El archivo supera los 2 MB." };
  }

  const texto = decodificarCsv(new Uint8Array(await archivo.arrayBuffer()));
  const resultado = parsearCsvClientes(texto);
  if ("error" in resultado) return { error: resultado.error };

  const existentes = await prisma.cliente.findMany({
    select: { nombre: true, telefono: true, email: true },
  });
  const filas = clasificarFilas(resultado.filas, existentes);
  const nuevas = filas.filter((f) => f.estado === "nueva").map((f) => f.datos);

  return {
    vista: {
      filas,
      invalidas: resultado.invalidas,
      cabecerasNoReconocidas: resultado.cabecerasNoReconocidas,
      payload: JSON.stringify(nuevas),
    },
  };
}

export async function confirmarImportacionAction(
  _estado: EstadoImportacion,
  formData: FormData,
): Promise<EstadoImportacion> {
  await requireUser();

  let bruto: unknown;
  try {
    bruto = JSON.parse(String(formData.get("payload") ?? "[]"));
  } catch {
    return { error: "Los datos de la importación no son válidos." };
  }

  const validadas = esquemaFilasImportacion.safeParse(bruto);
  if (!validadas.success) {
    return { error: "Los datos de la importación no son válidos." };
  }

  // Se vuelve a comprobar contra la base: entre la vista previa y la confirmación pudo cambiar.
  const existentes = await prisma.cliente.findMany({
    select: { nombre: true, telefono: true, email: true },
  });
  const nuevas = clasificarFilas(
    validadas.data.map((datos, indice) => ({ numeroLinea: indice + 2, datos })),
    existentes,
  ).filter((f) => f.estado === "nueva");

  if (nuevas.length === 0) {
    return { error: "No hay clientes nuevos que importar." };
  }

  await prisma.cliente.createMany({
    data: nuevas.map(({ datos }) => ({
      nombre: datos.nombre,
      telefono: datos.telefono,
      email: datos.email,
      direccion: datos.direccion,
      localidad: datos.localidad,
    })),
  });

  revalidatePath("/dashboard/clientes");
  redirect(`/dashboard/clientes?importados=${nuevas.length}`);
}
