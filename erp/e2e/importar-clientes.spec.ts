import { expect, test } from "@playwright/test";
import { prisma } from "../lib/db";
import { asegurarAdmin, iniciarSesion, limpiarDatosE2E, terminar } from "./soporte";

const ADMIN = { email: "e2e-importar@mrplumbarius.es", password: "ImportarE2E12345" };

const csv = (texto: string) => ({
  name: "clientes.csv",
  mimeType: "text/csv",
  buffer: Buffer.from(texto, "utf-8"),
});

test.beforeAll(async () => {
  await limpiarDatosE2E();
  await asegurarAdmin(ADMIN.email, ADMIN.password);
});

test.afterAll(async () => {
  await terminar(ADMIN.email);
});

test("la vista previa clasifica las filas y solo se importan las nuevas", async ({ page }) => {
  await prisma.cliente.create({ data: { nombre: "E2E Existente", telefono: "600111222" } });

  await iniciarSesion(page, ADMIN.email, ADMIN.password);
  await page.goto("/dashboard/clientes/importar");

  await page.getByLabel("Archivo CSV").setInputFiles(
    csv(
      [
        "Nombre;Teléfono;Email",
        "E2E Importada Nueva;611 22 33 44;nueva@e2e.es",
        "E2E Otra Persona;600 11 12 22;",
        ";655000111;",
      ].join("\n"),
    ),
  );
  await page.getByRole("button", { name: "Ver vista previa" }).click();

  const vista = page.getByRole("region", { name: "Vista previa" });
  await expect(vista).toContainText("1 nuevos · 1 duplicados · 1 no válidos");
  await expect(vista.getByText("Ya existe un cliente con el mismo teléfono")).toBeVisible();
  await expect(vista.getByText("Falta el nombre")).toBeVisible();
  expect(await prisma.cliente.count({ where: { nombre: "E2E Importada Nueva" } })).toBe(0);

  await page.getByRole("button", { name: "Importar 1 cliente nuevo" }).click();
  await expect(page).toHaveURL(/\/dashboard\/clientes\?importados=1$/);
  await expect(page.getByText("1 cliente importado")).toBeVisible();

  const importado = await prisma.cliente.findFirst({ where: { nombre: "E2E Importada Nueva" } });
  expect(importado?.telefono).toBe("611223344");
  expect(importado?.email).toBe("nueva@e2e.es");
  expect(await prisma.cliente.count({ where: { nombre: "E2E Otra Persona" } })).toBe(0);
});

test("un CSV sin columna de nombre muestra el error", async ({ page }) => {
  await iniciarSesion(page, ADMIN.email, ADMIN.password);
  await page.goto("/dashboard/clientes/importar");

  await page.getByLabel("Archivo CSV").setInputFiles(csv("Teléfono;Email\n600111222;a@x.es"));
  await page.getByRole("button", { name: "Ver vista previa" }).click();

  await expect(
    page.getByText("El CSV necesita una columna de nombre (nombre, cliente o razón social)."),
  ).toBeVisible();
});
