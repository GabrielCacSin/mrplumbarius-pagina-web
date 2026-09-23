import { describe, expect, it } from "vitest";
import { calcularMargen, costesPorCategoria, ingresosAceptados, nivelMargen, sumarCentimos } from "./margen";

describe("margen", () => {
  it("suma céntimos y devuelve 0 si no hay valores", () => {
    expect(sumarCentimos([100, 250])).toBe(350);
    expect(sumarCentimos([])).toBe(0);
  });

  it("los ingresos son solo la base de los presupuestos aceptados", () => {
    expect(
      ingresosAceptados([
        { estado: "ACEPTADO", baseCentimos: 100000 },
        { estado: "ACEPTADO", baseCentimos: 20000 },
        { estado: "ENVIADO", baseCentimos: 999999 },
        { estado: "RECHAZADO", baseCentimos: 5 },
      ]),
    ).toBe(120000);
  });

  it("calcula margen y porcentaje con un decimal", () => {
    expect(calcularMargen(100000, 70000)).toEqual({ margenCentimos: 30000, porcentaje: 30 });
    expect(calcularMargen(300, 301)).toEqual({ margenCentimos: -1, porcentaje: -0.3 });
  });

  it("el porcentaje es null si no hay ingresos", () => {
    expect(calcularMargen(0, 5000)).toEqual({ margenCentimos: -5000, porcentaje: null });
  });

  it("clasifica el nivel de margen", () => {
    expect(nivelMargen(0, 5000)).toBe("sin-datos");
    expect(nivelMargen(100000, 120000)).toBe("perdida");
    expect(nivelMargen(100000, 95000)).toBe("bajo");
    expect(nivelMargen(100000, 90000)).toBe("correcto");
  });

  it("agrupa costes por categoría", () => {
    expect(
      costesPorCategoria([
        { categoria: "MATERIAL", baseCentimos: 100 },
        { categoria: "MATERIAL", baseCentimos: 50 },
        { categoria: "SUBCONTRATA", baseCentimos: 70 },
      ]),
    ).toEqual({ MATERIAL: 150, SUBCONTRATA: 70 });
  });
});
