"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/auth";
import { createSession } from "@/lib/session";

export type LoginState = {
  error?: string;
};

export async function loginAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Introduce email y contraseña." };
  }

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !user.activo) {
    return { error: "Credenciales incorrectas." };
  }

  const validPassword = await verifyPassword(password, user.passwordHash);
  if (!validPassword) {
    return { error: "Credenciales incorrectas." };
  }

  // El enum Role de Prisma usa exactamente los mismos valores que SessionPayload["role"].
  await createSession({ userId: user.id, role: user.role as "superadmin" | "admin" });

  redirect("/dashboard");
}
