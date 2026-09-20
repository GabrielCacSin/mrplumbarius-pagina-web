import { expect, test, type Page } from "@playwright/test";
import { fechaAInput, hoyMadrid, sumarDias } from "../lib/domain/fechas";
import { asegurarAdmin, iniciarSesion, limpiarDatosE2E, terminar } from "./soporte";

const ADMIN = { email: "e2e-caducidades@mrplumbarius.es", password: "CaducidadesE2E123" };

const enDias = (dias: number) => fechaAInput(sumarDias(hoyMadrid(), dias));

async function crear(page: Page, titulo: string, dias: number) {
  await page.goto("/dashboard/caducidades/nueva");
  await page.getByLabel("Título").fill(titulo);
  await page.getByLabel("Fecha de vencimiento").fill(enDias(dias));
  await page.getByRole("button", { name: "Crear caducidad" }).click();
  await expect(page).toHaveURL("/dashboard/caducidades");
}

test.beforeAll(async () => {
  await limpiarDatosE2E();
  await asegurarAdmin(ADMIN.email, ADMIN.password);
});

test.afterAll(async () => {
  await terminar(ADMIN.email);
});

test("el panel separa vencidas, próximas y futuras, y permite renovar y eliminar", async ({ page }) => {
  await iniciarSesion(page, ADMIN.email, ADMIN.password);

  await crear(page, "E2E Vencida", -3);
  await crear(page, "E2E Próxima", 5);
  await crear(page, "E2E Futura", 200);

  const vencidas = page.getByRole("region", { name: "Vencidas" });
  const proximas = page.getByRole("region", { name: "Próximas" });
  const futuras = page.getByRole("region", { name: "Más adelante" });

  await expect(vencidas.getByText("E2E Vencida")).toBeVisible();
  await expect(vencidas.getByText("Venció hace 3 días")).toBeVisible();
  await expect(proximas.getByText("E2E Próxima")).toBeVisible();
  await expect(proximas.getByText("Vence en 5 días")).toBeVisible();
  await expect(futuras.getByText("E2E Futura")).toBeVisible();

  await page.goto("/dashboard");
  const avisos = page.getByRole("region", { name: "Caducidades" });
  await expect(avisos.getByText("E2E Vencida")).toBeVisible();
  await expect(avisos.getByText("E2E Próxima")).toBeVisible();
  await expect(avisos.getByText("E2E Futura")).toHaveCount(0);

  await page.goto("/dashboard/caducidades");
  await vencidas.getByRole("link", { name: "E2E Vencida" }).click();
  await page.getByLabel("Fecha de vencimiento").fill(enDias(300));
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(page).toHaveURL("/dashboard/caducidades");
  await expect(vencidas.getByText("E2E Vencida")).toHaveCount(0);
  await expect(futuras.getByText("E2E Vencida")).toBeVisible();

  await proximas.getByRole("link", { name: "E2E Próxima" }).click();
  await page.getByRole("button", { name: "Eliminar caducidad" }).click();
  await expect(page).toHaveURL("/dashboard/caducidades");
  await expect(page.getByText("E2E Próxima")).toHaveCount(0);
});

test("una fecha inválida muestra el error sin perder lo escrito", async ({ page }) => {
  await iniciarSesion(page, ADMIN.email, ADMIN.password);

  await page.goto("/dashboard/caducidades/nueva");
  await page.getByLabel("Tipo").selectOption("ITV_VEHICULO");
  await page.getByLabel("Título").fill("E2E Sin fecha");
  await page.getByRole("button", { name: "Crear caducidad" }).click();

  await expect(page.getByText("Fecha no válida")).toBeVisible();
  await expect(page.getByLabel("Título")).toHaveValue("E2E Sin fecha");
  await expect(page.getByLabel("Tipo")).toHaveValue("ITV_VEHICULO");
});
