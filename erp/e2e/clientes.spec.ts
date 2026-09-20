import { expect, test } from "@playwright/test";
import { asegurarAdmin, iniciarSesion, limpiarDatosE2E, terminar } from "./soporte";

const ADMIN = { email: "e2e-clientes@mrplumbarius.es", password: "ClientesE2E12345" };

test.beforeAll(async () => {
  await limpiarDatosE2E();
  await asegurarAdmin(ADMIN.email, ADMIN.password);
});

test.afterAll(async () => {
  await terminar(ADMIN.email);
});

test("crear un cliente, avisar del duplicado y crear una obra", async ({ page }) => {
  await iniciarSesion(page, ADMIN.email, ADMIN.password);

  await page.goto("/dashboard/clientes/nuevo");
  await page.getByLabel("Nombre").fill("E2E Cliente Uno");
  await page.getByLabel("Teléfono").fill("600 11 22 33");
  await page.getByRole("button", { name: "Crear cliente" }).click();
  await expect(page.getByRole("heading", { name: "E2E Cliente Uno" })).toBeVisible();
  await expect(page.getByText("600112233")).toBeVisible();

  await page.goto("/dashboard/clientes/nuevo");
  await page.getByLabel("Nombre").fill("E2E Cliente Dos");
  await page.getByLabel("Teléfono").fill("+34600112233");
  await page.getByRole("button", { name: "Crear cliente" }).click();
  await expect(page.getByText("Puede que este cliente ya exista:")).toBeVisible();
  await expect(page.getByText("mismo teléfono")).toBeVisible();
  await page.getByRole("button", { name: "Crear igualmente" }).click();
  await expect(page.getByRole("heading", { name: "E2E Cliente Dos" })).toBeVisible();

  await page.goto("/dashboard/clientes?q=E2E Cliente");
  await expect(page.getByRole("link", { name: "E2E Cliente Uno" })).toBeVisible();
  await expect(page.getByRole("link", { name: "E2E Cliente Dos" })).toBeVisible();

  await page.getByRole("link", { name: "E2E Cliente Dos" }).click();
  await page.getByRole("link", { name: "Nueva obra" }).click();
  await page.getByLabel("Nombre de la obra").fill("E2E Reforma baño");
  await page.getByRole("button", { name: "Crear obra" }).click();
  await expect(page.getByRole("heading", { name: "E2E Reforma baño" })).toBeVisible();

  await page.getByLabel("Cambiar estado").selectOption("EN_CURSO");
  await page.getByRole("button", { name: "Guardar estado" }).click();
  await expect(page.locator("span.rounded-full", { hasText: "En curso" })).toBeVisible();
});

test("un cliente archivado desaparece del listado y se puede reactivar", async ({ page }) => {
  await iniciarSesion(page, ADMIN.email, ADMIN.password);

  await page.goto("/dashboard/clientes/nuevo");
  await page.getByLabel("Nombre").fill("E2E Cliente Archivable");
  await page.getByRole("button", { name: "Crear cliente" }).click();
  await expect(page.getByRole("heading", { name: "E2E Cliente Archivable" })).toBeVisible();

  await page.getByRole("button", { name: "Archivar" }).click();
  await expect(page).toHaveURL("/dashboard/clientes");

  await page.goto("/dashboard/clientes?q=E2E Cliente Archivable");
  await expect(page.getByRole("link", { name: "E2E Cliente Archivable" })).toHaveCount(0);

  await page.goto("/dashboard/clientes?q=E2E Cliente Archivable&archivados=1");
  await page.getByRole("link", { name: "E2E Cliente Archivable" }).click();
  await page.getByRole("button", { name: "Reactivar" }).click();
  await expect(page.getByRole("heading", { name: "E2E Cliente Archivable" })).toBeVisible();
  await expect(page.getByText("Archivado")).toHaveCount(0);
});
