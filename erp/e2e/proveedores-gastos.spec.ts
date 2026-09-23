import { expect, test } from "@playwright/test";
import { prisma } from "../lib/db";
import { hoyMadrid, sumarDias } from "../lib/domain/fechas";
import { asegurarAdmin, iniciarSesion, limpiarDatosE2E, terminar } from "./soporte";

const ADMIN = { email: "e2e-proveedores@mrplumbarius.es", password: "ProveedoresE2E123" };

test.beforeAll(async () => {
  await limpiarDatosE2E();
  await asegurarAdmin(ADMIN.email, ADMIN.password);
});

test.afterAll(async () => {
  await terminar(ADMIN.email);
});

test("crear un proveedor, avisar del duplicado y archivarlo", async ({ page }) => {
  await iniciarSesion(page, ADMIN.email, ADMIN.password);

  await page.goto("/dashboard/proveedores/nuevo");
  await page.getByLabel("Nombre").fill("E2E Suministros Norte");
  await page.getByLabel("Teléfono").fill("921 00 11 22");
  await page.getByRole("button", { name: "Crear proveedor" }).click();
  await expect(page.getByRole("heading", { name: "E2E Suministros Norte" })).toBeVisible();
  await expect(page.getByText("921001122")).toBeVisible();

  await page.goto("/dashboard/proveedores/nuevo");
  await page.getByLabel("Nombre").fill("E2E Suministros Norte");
  await page.getByRole("button", { name: "Crear proveedor" }).click();
  await expect(page.getByText("Puede que este proveedor ya exista:")).toBeVisible();
  await expect(page.getByText("mismo nombre")).toBeVisible();

  await page.goto("/dashboard/proveedores?q=E2E Suministros");
  await expect(page.getByRole("link", { name: "E2E Suministros Norte" })).toBeVisible();

  await page.getByRole("link", { name: "E2E Suministros Norte" }).click();
  await page.getByRole("button", { name: "Archivar" }).click();
  await expect(page).toHaveURL("/dashboard/proveedores");
  await page.goto("/dashboard/proveedores?q=E2E Suministros");
  await expect(page.getByText("No hay proveedores que coincidan.")).toBeVisible();
  await page.goto("/dashboard/proveedores?q=E2E Suministros&archivados=1");
  await expect(page.getByRole("link", { name: "E2E Suministros Norte" })).toBeVisible();
});

test("los gastos calculan el margen de la obra y no admiten un documento duplicado", async ({ page }) => {
  const hoy = hoyMadrid();
  const cliente = await prisma.cliente.create({ data: { nombre: "E2E Cliente Margen" } });
  const obra = await prisma.obra.create({ data: { clienteId: cliente.id, nombre: "E2E Obra Margen" } });
  await prisma.presupuesto.create({
    data: {
      obraId: obra.id,
      fechaEmision: hoy,
      validoHasta: sumarDias(hoy, 30),
      baseCentimos: 1000000,
      ivaPorcentaje: 21,
      estado: "ACEPTADO",
    },
  });
  await prisma.proveedor.create({ data: { nombre: "E2E Proveedor Gastos" } });

  await iniciarSesion(page, ADMIN.email, ADMIN.password);

  await page.goto(`/dashboard/gastos/nuevo?obraId=${obra.id}&volverA=obra`);
  await page.getByLabel("Proveedor (opcional)").selectOption({ label: "E2E Proveedor Gastos" });
  await page.getByLabel("Concepto").fill("E2E Caldera");
  await page.getByLabel("Número de documento (opcional)").fill("E2E-ALB-1");
  await page.getByLabel("Base imponible (€)").fill("7.000,00");
  await expect(page.getByText("Total 8.470,00 €")).toBeVisible();
  await page.getByRole("button", { name: "Crear gasto" }).click();

  await expect(page).toHaveURL(`/dashboard/obras/${obra.id}`);
  const margen = page.getByRole("region", { name: "Margen", exact: true });
  await expect(margen.getByText("(30 %)")).toBeVisible();
  await expect(margen.getByText("Margen correcto")).toBeVisible();

  await page.goto(`/dashboard/gastos/nuevo?obraId=${obra.id}&volverA=obra`);
  await page.getByLabel("Concepto").fill("E2E Extra");
  await page.getByLabel("Base imponible (€)").fill("2.500,00");
  await page.getByRole("button", { name: "Crear gasto" }).click();
  await expect(page).toHaveURL(`/dashboard/obras/${obra.id}`);
  await expect(margen.getByText("(5 %)")).toBeVisible();
  await expect(margen.getByText("Margen bajo")).toBeVisible();

  await page.goto(`/dashboard/gastos/nuevo?obraId=${obra.id}`);
  await page.getByLabel("Proveedor (opcional)").selectOption({ label: "E2E Proveedor Gastos" });
  await page.getByLabel("Concepto").fill("E2E Repetido");
  await page.getByLabel("Número de documento (opcional)").fill("E2E-ALB-1");
  await page.getByLabel("Base imponible (€)").fill("100,00");
  await page.getByRole("button", { name: "Crear gasto" }).click();
  await expect(
    page.getByText("Ya existe un gasto con ese proveedor, tipo de documento y referencia"),
  ).toBeVisible();

  await page.goto("/dashboard/gastos");
  const resumen = page.getByRole("region", { name: "Margen por obra" });
  await expect(resumen.getByRole("link", { name: "E2E Obra Margen" })).toBeVisible();

  await page.goto(`/dashboard/gastos?obraId=${obra.id}`);
  await page.getByRole("button", { name: "Marcar pagado" }).first().click();
  await expect(page.locator("span.rounded-full", { hasText: "Pagado" }).first()).toBeVisible();
});
