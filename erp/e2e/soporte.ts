import { expect, type Page } from "@playwright/test";
import { hashPassword } from "../lib/auth";
import { prisma } from "../lib/db";

export async function asegurarAdmin(email: string, password: string) {
  const passwordHash = await hashPassword(password);
  await prisma.user.upsert({
    where: { email },
    update: { activo: true, passwordHash },
    create: { email, nombre: "Admin E2E", role: "admin", passwordHash },
  });
}

export async function iniciarSesion(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Contraseña").fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL("/dashboard");
}

// Todo lo que crean los tests empieza por "E2E" para poder limpiarlo sin tocar datos reales.
export async function limpiarDatosE2E() {
  await prisma.cobro.deleteMany({ where: { obra: { nombre: { startsWith: "E2E" } } } });
  await prisma.gasto.deleteMany({ where: { obra: { nombre: { startsWith: "E2E" } } } });
  await prisma.ofertaProveedor.deleteMany({ where: { obra: { nombre: { startsWith: "E2E" } } } });
  await prisma.expediente.deleteMany({ where: { obra: { nombre: { startsWith: "E2E" } } } });
  await prisma.presupuesto.deleteMany({ where: { obra: { nombre: { startsWith: "E2E" } } } });
  await prisma.obra.deleteMany({ where: { nombre: { startsWith: "E2E" } } });
  await prisma.cliente.deleteMany({ where: { nombre: { startsWith: "E2E" } } });
  await prisma.proveedor.deleteMany({ where: { nombre: { startsWith: "E2E" } } });
  await prisma.caducidad.deleteMany({ where: { titulo: { startsWith: "E2E" } } });
}

export async function terminar(emailUsuario: string) {
  await limpiarDatosE2E();
  await prisma.user.deleteMany({ where: { email: emailUsuario } });
  await prisma.$disconnect();
}
