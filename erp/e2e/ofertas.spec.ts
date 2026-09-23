import { expect, test } from "@playwright/test";
import { prisma } from "../lib/db";
import { hoyMadrid, sumarDias } from "../lib/domain/fechas";
import { asegurarAdmin, iniciarSesion, limpiarDatosE2E, terminar } from "./soporte";

const ADMIN = { email: "e2e-ofertas@mrplumbarius.es", password: "OfertasE2E123456" };

test.beforeAll(async () => {
  await limpiarDatosE2E();
  await asegurarAdmin(ADMIN.email, ADMIN.password);
});

test.afterAll(async () => {
  await terminar(ADMIN.email);
});

test("pedir ofertas a dos proveedores, compararlas y elegir la más barata", async ({ page }) => {
  const cliente = await prisma.cliente.create({ data: { nombre: "E2E Cliente Ofertas" } });
  const obra = await prisma.obra.create({ data: { clienteId: cliente.id, nombre: "E2E Obra Ofertas" } });
  await prisma.proveedor.create({ data: { nombre: "E2E Mayorista Uno" } });
  await prisma.proveedor.create({ data: { nombre: "E2E Mayorista Dos" } });

  await iniciarSesion(page, ADMIN.email, ADMIN.password);

  for (const proveedor of ["E2E Mayorista Uno", "E2E Mayorista Dos"]) {
    await page.goto(`/dashboard/ofertas/nuevo?obraId=${obra.id}`);
    await page.getByLabel("Proveedor").selectOption({ label: proveedor });
    await page.getByLabel("Qué se pide").fill("E2E Calderas");
    await page.getByRole("button", { name: "Registrar solicitud" }).click();
    await expect(page.getByRole("heading", { name: "E2E Calderas" })).toBeVisible();
  }

  const uno = await prisma.ofertaProveedor.findFirstOrThrow({
    where: { obraId: obra.id, proveedor: { nombre: "E2E Mayorista Uno" } },
  });
  const dos = await prisma.ofertaProveedor.findFirstOrThrow({
    where: { obraId: obra.id, proveedor: { nombre: "E2E Mayorista Dos" } },
  });

  await page.goto(`/dashboard/ofertas/${uno.id}`);
  await page.getByLabel("Importe (€, sin IVA)").fill("3.000,00");
  await page.getByRole("button", { name: "Marcar como recibida" }).click();
  await expect(page.locator("span.rounded-full", { hasText: "Recibida" })).toBeVisible();

  await page.goto(`/dashboard/ofertas/${dos.id}`);
  await page.getByLabel("Importe (€, sin IVA)").fill("2.600,00");
  await page.getByRole("button", { name: "Marcar como recibida" }).click();
  await expect(page.locator("span.rounded-full", { hasText: "Recibida" })).toBeVisible();

  await page.goto(`/dashboard/obras/${obra.id}`);
  const bloque = page.getByRole("region", { name: "Ofertas de proveedores" });
  await expect(bloque.getByText("Más barata")).toHaveCount(1);
  await expect(bloque.locator("li", { hasText: "E2E Mayorista Dos" }).getByText("Más barata")).toBeVisible();

  await page.goto(`/dashboard/ofertas/${dos.id}`);
  await page.getByRole("button", { name: "Elegir esta oferta" }).click();
  await expect(page.locator("span.rounded-full", { hasText: "Elegida" })).toBeVisible();

  await page.getByRole("button", { name: "Volver a recibida" }).click();
  await expect(page.locator("span.rounded-full", { hasText: "Recibida" })).toBeVisible();
  await expect(page.getByText("2.600,00 €").first()).toBeVisible();
});

test("una oferta sin respuesta pasados unos días pide seguimiento y no se puede recibir sin importe", async ({ page }) => {
  const cliente = await prisma.cliente.create({ data: { nombre: "E2E Cliente Seguimiento Ofertas" } });
  const obra = await prisma.obra.create({ data: { clienteId: cliente.id, nombre: "E2E Obra Seguimiento Ofertas" } });
  const proveedor = await prisma.proveedor.create({ data: { nombre: "E2E Mayorista Lento" } });
  const oferta = await prisma.ofertaProveedor.create({
    data: {
      obraId: obra.id,
      proveedorId: proveedor.id,
      descripcion: "E2E Radiadores",
      fechaSolicitud: sumarDias(hoyMadrid(), -5),
    },
  });

  await iniciarSesion(page, ADMIN.email, ADMIN.password);

  await page.goto("/dashboard/ofertas?estado=SOLICITADA");
  await expect(page.getByText("Sin respuesta 5 días")).toBeVisible();

  await page.goto(`/dashboard/ofertas/${oferta.id}`);
  await page.getByLabel("Importe (€, sin IVA)").fill("0");
  await page.getByRole("button", { name: "Marcar como recibida" }).click();
  await expect(page.getByText("Indica un importe válido mayor que cero")).toBeVisible();
  await expect(page.locator("span.rounded-full", { hasText: "Solicitada" })).toBeVisible();
});
