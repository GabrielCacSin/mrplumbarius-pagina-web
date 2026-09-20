import { expect, test } from "@playwright/test";
import { prisma } from "../lib/db";
import { asegurarAdmin, iniciarSesion, limpiarDatosE2E, terminar } from "./soporte";

const ADMIN = { email: "e2e-legalizaciones@mrplumbarius.es", password: "LegalizacionesE2E123" };

test.beforeAll(async () => {
  await limpiarDatosE2E();
  await asegurarAdmin(ADMIN.email, ADMIN.password);
});

test.afterAll(async () => {
  await terminar(ADMIN.email);
});

test("un expediente crea su checklist y avanza al marcar documentos", async ({ page }) => {
  const cliente = await prisma.cliente.create({ data: { nombre: "E2E Cliente Legalizacion" } });
  const obra = await prisma.obra.create({
    data: { clienteId: cliente.id, nombre: "E2E Obra Legalizacion", tipo: "LEGALIZACION" },
  });

  await iniciarSesion(page, ADMIN.email, ADMIN.password);
  await page.goto(`/dashboard/legalizaciones/nuevo?obraId=${obra.id}`);
  await page.getByLabel("Asociación (opcional)").fill("Asociación E2E");
  await page.getByRole("button", { name: "Crear expediente" }).click();

  const documentacion = page.getByRole("region", { name: "Documentación" });
  await expect(page.getByRole("heading", { name: "Legalización: E2E Obra Legalizacion" })).toBeVisible();
  await expect(documentacion.getByRole("listitem")).toHaveCount(7);
  await expect(documentacion.getByText("Justificante bancario")).toHaveCount(0);
  await expect(documentacion.getByText("0/7")).toBeVisible();

  for (let i = 1; i <= 3; i++) {
    await documentacion.getByRole("button", { name: "Marcar recibido" }).first().click();
    await expect(documentacion.getByText(`${i}/7`)).toBeVisible();
  }
  await expect(documentacion.getByText(/Recibido el \d{2}\/\d{2}\/\d{4}/)).toHaveCount(3);

  await documentacion.getByRole("button", { name: "Marcar pendiente" }).first().click();
  await expect(documentacion.getByText("2/7")).toBeVisible();

  await page.getByLabel("Estado").selectOption("PRESENTADO");
  await page.getByRole("button", { name: "Guardar datos" }).click();
  await expect(page.locator("span.rounded-full", { hasText: "Presentado" })).toBeVisible();

  await page.goto(`/dashboard/obras/${obra.id}`);
  await expect(page.getByText("2/7")).toBeVisible();
});

test("una campaña añade el justificante bancario al checklist", async ({ page }) => {
  const cliente = await prisma.cliente.create({ data: { nombre: "E2E Cliente Campana" } });
  const obra = await prisma.obra.create({
    data: { clienteId: cliente.id, nombre: "E2E Obra Campana", tipo: "LEGALIZACION" },
  });

  await iniciarSesion(page, ADMIN.email, ADMIN.password);
  await page.goto(`/dashboard/legalizaciones/nuevo?obraId=${obra.id}`);
  await page.getByLabel(/Es una campaña/).check();
  await page.getByRole("button", { name: "Crear expediente" }).click();

  const documentacion = page.getByRole("region", { name: "Documentación" });
  await expect(documentacion.getByRole("listitem")).toHaveCount(8);
  await expect(documentacion.getByText("Justificante bancario")).toBeVisible();

  await page.goto("/dashboard");
  const bloque = page.getByRole("region", { name: "Legalizaciones pendientes" });
  await expect(bloque.getByRole("link", { name: "E2E Obra Campana" })).toBeVisible();
  await expect(bloque.getByText("0/8")).toBeVisible();
});
