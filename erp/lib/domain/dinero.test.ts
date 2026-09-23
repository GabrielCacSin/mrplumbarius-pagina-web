import { describe, expect, it } from "vitest";
import { calcularTotales, eurosACentimos, formatearEuros, centimosAInput } from "./dinero";

describe("eurosACentimos", () => {
  it.each([
    ["1234,56", 123456],
    ["1.234,56", 123456],
    ["1234.56", 123456],
    ["1234", 123400],
    ["12,5", 1250],
    ["12.5", 1250],
    ["1.234", 123400],
    ["1.234.567", 123456700],
    ["0,05", 5],
    ["  99,99  ", 9999],
  ])("interpreta %s como %i céntimos", (texto, esperado) => {
    expect(eurosACentimos(texto)).toBe(esperado);
  });

  it.each(["", "abc", "-5", "12,345", "1,2,3", ",5", "12.345,6.7"])(
    "rechaza %j",
    (texto) => {
      expect(eurosACentimos(texto)).toBeNull();
    },
  );
});

describe("formatearEuros", () => {
  it.each([
    [0, "0,00 €"],
    [5, "0,05 €"],
    [123456, "1.234,56 €"],
    [100000000, "1.000.000,00 €"],
    [-150, "-1,50 €"],
  ])("formatea %i céntimos como %s", (centimos, esperado) => {
    expect(formatearEuros(centimos)).toBe(esperado);
  });
});

describe("calcularTotales", () => {
  it("calcula el IVA del 21 %", () => {
    expect(calcularTotales(10000, 21)).toEqual({
      baseCentimos: 10000,
      ivaCentimos: 2100,
      totalCentimos: 12100,
    });
  });

  it("redondea el medio céntimo hacia arriba", () => {
    expect(calcularTotales(12345, 10)).toEqual({
      baseCentimos: 12345,
      ivaCentimos: 1235,
      totalCentimos: 13580,
    });
  });

  it("devuelve ceros con base cero", () => {
    expect(calcularTotales(0, 21)).toEqual({
      baseCentimos: 0,
      ivaCentimos: 0,
      totalCentimos: 0,
    });
  });
});

describe("centimosAInput", () => {
  it("devuelve el importe con coma decimal, sin símbolo ni separador de miles", () => {
    expect(centimosAInput(123456)).toBe("1234,56");
    expect(centimosAInput(5)).toBe("0,05");
    expect(centimosAInput(0)).toBe("0,00");
    expect(centimosAInput(100000000)).toBe("1000000,00");
  });

  it("se puede volver a leer con eurosACentimos", () => {
    expect(eurosACentimos(centimosAInput(123456))).toBe(123456);
  });
});
