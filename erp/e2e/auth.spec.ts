import { test, expect } from "@playwright/test";
import { prisma } from "../lib/db";
import { hashPassword } from "../lib/auth";

const SUPERADMIN = { email: "e2e-superadmin@mrplumbarius.es", password: "SuperadminE2E123" };
const ADMIN = { email: "e2e-admin@mrplumbarius.es", password: "AdminE2E123456" };

test.beforeAll(async () => {
  await prisma.user.upsert({
    where: { email: SUPERADMIN.email },
    update: {},
    create: {
      email: SUPERADMIN.email,
      nombre: "Superadmin E2E",
      role: "superadmin",
      passwordHash: await hashPassword(SUPERADMIN.password),
    },
  });

  await prisma.user.upsert({
    where: { email: ADMIN.email },
    update: {},
    create: {
      email: ADMIN.email,
      nombre: "Admin E2E",
      role: "admin",
      passwordHash: await hashPassword(ADMIN.password),
    },
  });
});

test.afterAll(async () => {
  await prisma.user.deleteMany({
    where: { email: { in: [SUPERADMIN.email, ADMIN.email] } },
  });
  await prisma.$disconnect();
});

test("login correcto redirige al dashboard", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(ADMIN.email);
  await page.getByLabel("Contraseña").fill(ADMIN.password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL("/dashboard");
});

test("login incorrecto muestra un error", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(ADMIN.email);
  await page.getByLabel("Contraseña").fill("contrasena-erronea");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByText("Credenciales incorrectas.")).toBeVisible();
});

test("un admin no puede acceder al backoffice", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(ADMIN.email);
  await page.getByLabel("Contraseña").fill(ADMIN.password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL("/dashboard");

  await page.goto("/backoffice");
  await expect(page).toHaveURL("/dashboard");
});

test("el superadmin sí puede acceder al backoffice", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(SUPERADMIN.email);
  await page.getByLabel("Contraseña").fill(SUPERADMIN.password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL("/dashboard");

  await page.goto("/backoffice");
  await expect(page).toHaveURL("/backoffice");
  await expect(page.getByRole("heading", { name: "Backoffice" })).toBeVisible();
});
