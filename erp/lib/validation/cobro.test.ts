import { describe, expect, it } from "vitest";
import { erroresPorCampo } from "./comunes";
import { esquemaCobro } from "./cobro";

const valido = {
  obraId: "obra1",
  presupuestoId: "",
  concepto: "Entrada 50 %",
  importe: "605,00",
  fechaVencimiento: "2026-10-15",
  fechaCobro: "",
  referenciaFactura: "",
  notas: "",
};

describe("esquemaCobro", () => {
  it("acepta un cobro correcto", () => {
    const r = esquemaCobro.safeParse(valido);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.importe).toBe(60500);
      expect(r.data.fechaVencimiento).toEqual(new Date(Date.UTC(2026, 9, 15)));
      expect(r.data.presupuestoId).toBeUndefined();
      expect(r.data.fechaCobro).toBeUndefined();
    }
  });

  it("el importe debe ser mayor que cero", () => {
    for (const importe of ["0", "0,00", "abc", ""]) {
      const r = esquemaCobro.safeParse({ ...valido, importe });
      expect(r.success).toBe(false);
      if (!r.success) expect(erroresPorCampo(r.error).importe).toBeDefined();
    }
  });

  it("exige obra, concepto y vencimiento", () => {
    for (const campo of ["obraId", "concepto", "fechaVencimiento"] as const) {
      const r = esquemaCobro.safeParse({ ...valido, [campo]: "" });
      expect(r.success).toBe(false);
      if (!r.success) expect(erroresPorCampo(r.error)[campo]).toBeDefined();
    }
  });

  it("conserva la fecha de cobro y la referencia de factura cuando llegan", () => {
    const r = esquemaCobro.safeParse({ ...valido, fechaCobro: "2026-10-20", referenciaFactura: "F-2026-118" });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.fechaCobro).toEqual(new Date(Date.UTC(2026, 9, 20)));
      expect(r.data.referenciaFactura).toBe("F-2026-118");
    }
  });
});
