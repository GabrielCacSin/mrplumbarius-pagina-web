import { expect, test } from "@playwright/test";
import { prisma } from "../lib/db";
import { hoyMadrid, sumarDias } from "../lib/domain/fechas";
import { asegurarAdmin, iniciarSesion, limpiarDatosE2E, terminar } from "./soporte";

const ADMIN = { email: "e2e-cobros@mrplumbarius.es", password: "CobrosE2E123456789" };

test.beforeAll(async () => {
  await limpiarDatosE2E();
  await asegurarAdmin(ADMIN.email, ADMIN.password);
});

test.afterAll(async () => {
  await terminar(ADMIN.email);
});

test("programar un cobro vencido, verlo en el inicio y marcarlo como cobrado", async ({ page }) => {
  const hoy = hoyMadrid();
  const cliente = await prisma.cliente.create({ data: { nombre: "E2E Cliente Cobros" } });
  const obra = await prisma.obra.create({ data: { clienteId: cliente.id, nombre: "E2E Obra Cobros" } });
  await prisma.presupuesto.create({
    data: {
      obraId: obra.id,
      fechaEmision: hoy,
      validoHasta: sumarDias(hoy, 30),
      baseCentimos: 100000,
      ivaPorcentaje: 21,
      estado: "ACEPTADO",
    },
  });

  await iniciarSesion(page, ADMIN.email, ADMIN.password);

  await page.goto(`/dashboard/cobros/nuevo?obraId=${obra.id}&volverA=obra`);
  await page.getByLabel("Concepto").fill("E2E Entrada");
  await page.getByLabel("Importe con IVA (€)").fill("605,00");
  await page.getByLabel("Vencimiento").fill(sumarDias(hoy, -1).toISOString().slice(0, 10));
  await page.getByRole("button", { name: "Crear cobro" }).click();

  await expect(page).toHaveURL(`/dashboard/obras/${obra.id}`);
  const cobros = page.getByRole("region", { name: "Cobros", exact: true });
  await expect(cobros.getByText("E2E Entrada")).toBeVisible();
  await expect(cobros.locator("div", { hasText: /^Sin programar/ }).getByText("605,00 €")).toBeVisible();
  await expect(cobros.getByText("Venció ayer")).toBeVisible();

  await page.goto("/dashboard");
  await expect(page.getByRole("region", { name: "Cobros y pagos" }).getByText("E2E Entrada")).toBeVisible();

  await page.goto("/dashboard/cobros");
  const porCobrar = page.getByRole("region", { name: "Por cobrar" });
  await expect(porCobrar.getByText("Vencidos")).toBeVisible();
  await expect(porCobrar.getByText("E2E Entrada")).toBeVisible();

  await porCobrar.getByRole("button", { name: "Marcar cobrado" }).click();
  await expect(porCobrar.getByText("E2E Entrada")).toHaveCount(0);

  await page.goto(`/dashboard/obras/${obra.id}`);
  await expect(cobros.locator("div", { hasText: /^Cobrado/ }).getByText("605,00 €")).toBeVisible();
  await expect(cobros.locator("span.rounded-full", { hasText: "Cobrado" })).toBeVisible();
});

test("un gasto sin pagar aparece en «Por pagar» y desaparece al pagarlo", async ({ page }) => {
  const hoy = hoyMadrid();
  const cliente = await prisma.cliente.create({ data: { nombre: "E2E Cliente Pagos" } });
  const obra = await prisma.obra.create({ data: { clienteId: cliente.id, nombre: "E2E Obra Pagos" } });
  await prisma.gasto.create({
    data: {
      obraId: obra.id,
      concepto: "E2E Tubería pendiente",
      fecha: hoy,
      baseCentimos: 10000,
      ivaPorcentaje: 21,
      vencimientoPago: sumarDias(hoy, 3),
    },
  });

  await iniciarSesion(page, ADMIN.email, ADMIN.password);

  await page.goto("/dashboard/cobros");
  const porPagar = page.getByRole("region", { name: "Por pagar" });
  await expect(porPagar.getByText("E2E Tubería pendiente")).toBeVisible();
  await expect(porPagar.getByText("Próximos 7 días")).toBeVisible();
  await expect(porPagar.getByText("121,00 €").first()).toBeVisible();

  await porPagar.getByRole("button", { name: "Marcar pagado" }).click();
  await expect(porPagar.getByText("E2E Tubería pendiente")).toHaveCount(0);
});

test("el inicio avisa de ofertas sin respuesta y de obras con pérdida", async ({ page }) => {
  const hoy = hoyMadrid();
  const cliente = await prisma.cliente.create({ data: { nombre: "E2E Cliente Avisos" } });
  const obra = await prisma.obra.create({ data: { clienteId: cliente.id, nombre: "E2E Obra Avisos" } });
  const proveedor = await prisma.proveedor.create({ data: { nombre: "E2E Proveedor Avisos" } });
  await prisma.presupuesto.create({
    data: {
      obraId: obra.id,
      fechaEmision: hoy,
      validoHasta: sumarDias(hoy, 30),
      baseCentimos: 100000,
      ivaPorcentaje: 21,
      estado: "ACEPTADO",
    },
  });
  await prisma.gasto.create({
    data: { obraId: obra.id, concepto: "E2E Gasto grande", fecha: hoy, baseCentimos: 200000, ivaPorcentaje: 21 },
  });
  await prisma.ofertaProveedor.create({
    data: {
      obraId: obra.id,
      proveedorId: proveedor.id,
      descripcion: "E2E Oferta lenta",
      fechaSolicitud: sumarDias(hoy, -5),
    },
  });

  await iniciarSesion(page, ADMIN.email, ADMIN.password);

  const bloque = page.getByRole("region", { name: "Compras y márgenes" });
  await expect(bloque.getByText(/oferta(s)? de proveedor sin respuesta/)).toBeVisible();
  await expect(bloque.getByText(/obra(s)? con pérdida/)).toBeVisible();
});
