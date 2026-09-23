import { expect, test } from "@playwright/test";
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
