import { expect, test } from "@playwright/test";
import { prisma } from "../lib/db";
import { asegurarAdmin, iniciarSesion, limpiarDatosE2E, terminar } from "./soporte";

const ADMIN = { email: "e2e-presupuestos@mrplumbarius.es", password: "PresupuestosE2E123" };

test.beforeAll(async () => {
  await limpiarDatosE2E();
  await asegurarAdmin(ADMIN.email, ADMIN.password);
});

test.afterAll(async () => {
  await terminar(ADMIN.email);
});

test("crear un presupuesto con IVA reducido, enviarlo y aceptarlo", async ({ page }) => {
  const cliente = await prisma.cliente.create({ data: { nombre: "E2E Cliente Presupuesto" } });
  const obra = await prisma.obra.create({
    data: { clienteId: cliente.id, nombre: "E2E Obra Presupuesto", tipo: "REFORMA_INTEGRAL" },
  });

  await iniciarSesion(page, ADMIN.email, ADMIN.password);
  await page.goto(`/dashboard/presupuestos/nuevo?obraId=${obra.id}`);

  await page.getByLabel("Referencia (opcional)").fill("E2E-001");
  await page.getByLabel("Base imponible (€)").fill("1.000,00");
  await page.getByLabel("IVA", { exact: true }).selectOption("10");
  await expect(page.getByText("Total 1.100,00 €")).toBeVisible();

  await page.getByRole("button", { name: "Crear presupuesto" }).click();
  await expect(
    page.getByText("El IVA del 10 % exige marcar que el cliente aporta contrato o certificado de autopromoción."),
  ).toBeVisible();

  await page.getByLabel(/El cliente aporta contrato/).check();
  await page.getByRole("button", { name: "Crear presupuesto" }).click();

  await expect(page.getByRole("heading", { name: "Presupuesto E2E-001" })).toBeVisible();
  await expect(page.getByText("1.100,00 €")).toBeVisible();
  await expect(page.locator("span.rounded-full", { hasText: "Pendiente de enviar" })).toBeVisible();

  await page.getByRole("button", { name: "Marcar como enviado" }).click();
  await expect(page.locator("span.rounded-full", { hasText: "Enviado" }).first()).toBeVisible();

  await page.getByRole("button", { name: "Marcar como aceptado" }).click();
  await expect(page.locator("span.rounded-full", { hasText: "Aceptado" })).toBeVisible();

  await page.goto(`/dashboard/obras/${obra.id}`);
  await expect(page.locator("span.rounded-full", { hasText: "Aceptada" })).toBeVisible();
  await expect(page.getByRole("link", { name: "E2E-001" })).toBeVisible();

  await page.goto("/dashboard/presupuestos?estado=ACEPTADO");
  await expect(page.getByRole("link", { name: "E2E-001" })).toBeVisible();
});

test("un presupuesto enviado hace más de siete días pide seguimiento", async ({ page }) => {
  const cliente = await prisma.cliente.create({ data: { nombre: "E2E Cliente Seguimiento" } });
  const obra = await prisma.obra.create({
    data: { clienteId: cliente.id, nombre: "E2E Obra Seguimiento" },
  });
  const hace10Dias = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000);
  hace10Dias.setUTCHours(0, 0, 0, 0);
  const validoHasta = new Date(Date.now() + 20 * 24 * 60 * 60 * 1000);
  validoHasta.setUTCHours(0, 0, 0, 0);
  await prisma.presupuesto.create({
    data: {
      obraId: obra.id,
      referencia: "E2E-002",
      fechaEmision: hace10Dias,
      validoHasta,
      baseCentimos: 50000,
      ivaPorcentaje: 21,
      estado: "ENVIADO",
      fechaEnvio: hace10Dias,
    },
  });

  await iniciarSesion(page, ADMIN.email, ADMIN.password);
  await page.goto("/dashboard/presupuestos?estado=ENVIADO");
  await expect(page.getByText(/Sin respuesta \d+ días/).first()).toBeVisible();

  await page.goto("/dashboard");
  const bloque = page.getByRole("region", { name: "Presupuestos sin respuesta" });
  await expect(bloque.getByRole("link", { name: "E2E-002" })).toBeVisible();
});
