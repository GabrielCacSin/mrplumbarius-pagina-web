import { describe, expect, it } from "vitest";
import { erroresPorCampo } from "./comunes";
import { esquemaPresupuesto } from "./presupuesto";

const valido = {
  obraId: "obra1",
  referencia: "P-2026-001",
  fechaEmision: "2026-09-20",
  validezDias: "30",
  base: "1.234,56",
  ivaPorcentaje: "21",
  notas: "",
};

describe("esquemaPresupuesto", () => {
  it("acepta un presupuesto correcto y convierte importe y fecha", () => {
    const r = esquemaPresupuesto.safeParse(valido);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.base).toBe(123456);
      expect(r.data.validezDias).toBe(30);
      expect(r.data.ivaPorcentaje).toBe(21);
      expect(r.data.fechaEmision).toEqual(new Date(Date.UTC(2026, 8, 20)));
      expect(r.data.justificanteIva10).toBe(false);
      expect(r.data.notas).toBeUndefined();
    }
  });

  it("rechaza el IVA del 10 % sin justificante", () => {
    const r = esquemaPresupuesto.safeParse({ ...valido, ivaPorcentaje: "10" });
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(erroresPorCampo(r.error).ivaPorcentaje).toEqual([
        "El IVA del 10 % exige marcar que el cliente aporta contrato o certificado de autopromoción.",
      ]);
    }
  });

  it("acepta el IVA del 10 % con justificante marcado", () => {
    const r = esquemaPresupuesto.safeParse({ ...valido, ivaPorcentaje: "10", justificanteIva10: "on" });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.justificanteIva10).toBe(true);
  });

  it("rechaza un IVA distinto del 10 % y el 21 %", () => {
    const r = esquemaPresupuesto.safeParse({ ...valido, ivaPorcentaje: "4" });
    expect(r.success).toBe(false);
    if (!r.success) expect(erroresPorCampo(r.error).ivaPorcentaje).toEqual(["El IVA debe ser del 10 % o del 21 %."]);
  });

  it("rechaza un importe vacío, cero o mal escrito", () => {
    for (const base of ["", "0", "abc"]) {
      const r = esquemaPresupuesto.safeParse({ ...valido, base });
      expect(r.success).toBe(false);
      if (!r.success) expect(erroresPorCampo(r.error).base).toEqual(["Importe no válido"]);
    }
  });

  it("rechaza una validez fuera de rango y una obra sin elegir", () => {
    const r = esquemaPresupuesto.safeParse({ ...valido, validezDias: "0", obraId: "" });
    expect(r.success).toBe(false);
    if (!r.success) {
      const errores = erroresPorCampo(r.error);
      expect(errores.validezDias).toEqual(["Mínimo 1"]);
      expect(errores.obraId).toEqual(["Elige una obra"]);
    }
  });
});
