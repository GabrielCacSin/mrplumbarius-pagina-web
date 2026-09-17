"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { getCurrentUser } from "@/lib/session";

async function requireSuperadmin() {
  const user = await getCurrentUser();
  if (user?.role !== "superadmin") {
    redirect("/dashboard");
  }
}

export async function createAdminAction(formData: FormData) {
  await requireSuperadmin();

  const nombre = String(formData.get("nombre") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!nombre || !email || password.length < 8) {
    throw new Error("Datos inválidos para crear un admin.");
  }

  const passwordHash = await hashPassword(password);
  await prisma.user.create({
    data: { nombre, email, passwordHash, role: "admin" },
  });

  revalidatePath("/backoffice");
}

export async function resetPasswordAction(formData: FormData) {
  await requireSuperadmin();

  const userId = String(formData.get("userId") ?? "");
  const temporaryPassword = Math.random().toString(36).slice(-10);
  const passwordHash = await hashPassword(temporaryPassword);

  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });

  // De momento se imprime en el log del servidor; comunicárselo al empleado
  // por un canal seguro es manual hasta que exista un módulo de notificaciones.
  console.log(`Nueva contraseña temporal para ${userId}: ${temporaryPassword}`);

  revalidatePath("/backoffice");
}

export async function toggleActiveAction(formData: FormData) {
  await requireSuperadmin();

  const userId = String(formData.get("userId") ?? "");
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });

  await prisma.user.update({
    where: { id: userId },
    data: { activo: !user.activo },
  });

  revalidatePath("/backoffice");
}
