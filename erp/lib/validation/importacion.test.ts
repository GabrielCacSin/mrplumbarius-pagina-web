import { describe, expect, it } from "vitest";
import { MAX_FILAS_IMPORTACION } from "../domain/csv-clientes";
import { esquemaFilasImportacion } from "./importacion";

const fila = {
  nombre: "Ana López",
  telefono: "600112233",
  email: "ana@x.es",
  direccion: null,
  localidad: "Segovia",
};

describe("esquemaFilasImportacion", () => {
  it("acepta filas correctas con campos opcionales nulos", () => {
    const r = esquemaFilasImportacion.safeParse([fila, { ...fila, nombre: "Luis", telefono: null, email: null }]);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data).toHaveLength(2);
  });

  it("vuelve a normalizar teléfono y email", () => {
    const r = esquemaFilasImportacion.safeParse([{ ...fila, telefono: " +34 600 11 22 33 ", email: " ANA@X.ES " }]);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data[0].telefono).toBe("600112233");
      expect(r.data[0].email).toBe("ana@x.es");
    }
  });

  it("rechaza filas sin nombre o con email inválido", () => {
    expect(esquemaFilasImportacion.safeParse([{ ...fila, nombre: "  " }]).success).toBe(false);
    expect(esquemaFilasImportacion.safeParse([{ ...fila, email: "no-es-email" }]).success).toBe(false);
  });

  it("rechaza datos que no son una lista de filas", () => {
    expect(esquemaFilasImportacion.safeParse({ nombre: "Ana" }).success).toBe(false);
    expect(esquemaFilasImportacion.safeParse("texto").success).toBe(false);
  });

  it("rechaza más filas del máximo permitido", () => {
    const muchas = Array.from({ length: MAX_FILAS_IMPORTACION + 1 }, (_, i) => ({ ...fila, nombre: `Cliente ${i}` }));
    expect(esquemaFilasImportacion.safeParse(muchas).success).toBe(false);
  });
});
