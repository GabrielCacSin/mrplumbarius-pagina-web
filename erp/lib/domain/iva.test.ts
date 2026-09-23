import { describe, expect, it } from "vitest";
import { validarIva, validarIvaGasto } from "./iva";

describe("validarIva", () => {
  it("acepta el 21 % con o sin justificante", () => {
    expect(validarIva(21, false)).toBeNull();
    expect(validarIva(21, true)).toBeNull();
  });

  it("acepta el 10 % cuando el cliente aporta contrato o certificado", () => {
    expect(validarIva(10, true)).toBeNull();
  });

  it("rechaza el 10 % sin justificante", () => {
    expect(validarIva(10, false)).toBe(
      "El IVA del 10 % exige marcar que el cliente aporta contrato o certificado de autopromoción.",
    );
  });

  it("rechaza cualquier otro porcentaje", () => {
    expect(validarIva(5, false)).toBe("El IVA debe ser del 10 % o del 21 %.");
  });
});

describe("validarIvaGasto", () => {
  it("acepta 0, 4, 10 y 21", () => {
    for (const iva of [0, 4, 10, 21]) expect(validarIvaGasto(iva)).toBeNull();
  });
  it("rechaza otros valores", () => {
    expect(validarIvaGasto(7)).toBe("El IVA debe ser 0 %, 4 %, 10 % o 21 %.");
  });
});
