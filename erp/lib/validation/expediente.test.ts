import { describe, expect, it } from "vitest";
import { erroresPorCampo } from "./comunes";
import { esquemaEdicionExpediente, esquemaNuevoExpediente } from "./expediente";

describe("esquemaNuevoExpediente", () => {
  const valido = { obraId: "o1", tipoInstalacion: "GAS", asociacion: "", notas: "" };

  it("acepta un expediente sin campaña por defecto", () => {
    const r = esquemaNuevoExpediente.safeParse(valido);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.esCampana).toBe(false);
      expect(r.data.asociacion).toBeUndefined();
    }
  });

  it("reconoce la casilla de campaña marcada", () => {
    const r = esquemaNuevoExpediente.safeParse({ ...valido, esCampana: "on" });
    expect(r.success && r.data.esCampana).toBe(true);
  });

  it("rechaza obra sin elegir y tipo desconocido", () => {
    const r = esquemaNuevoExpediente.safeParse({ ...valido, obraId: "", tipoInstalacion: "AGUA" });
    expect(r.success).toBe(false);
    if (!r.success) {
      const errores = erroresPorCampo(r.error);
      expect(errores.obraId).toEqual(["Elige una obra"]);
      expect(errores.tipoInstalacion).toEqual(["Elige un tipo"]);
    }
  });
});

describe("esquemaEdicionExpediente", () => {
  it("acepta cambiar estado, asociación y notas", () => {
    const r = esquemaEdicionExpediente.safeParse({
      tipoInstalacion: "CALEFACCION",
      estado: "PRESENTADO",
      asociacion: "Asociación Segovia",
      notas: "Presentado el lunes",
    });
    expect(r.success).toBe(true);
  });

  it("rechaza un estado desconocido", () => {
    const r = esquemaEdicionExpediente.safeParse({ tipoInstalacion: "GAS", estado: "PERDIDO" });
    expect(r.success).toBe(false);
    if (!r.success) expect(erroresPorCampo(r.error).estado).toEqual(["Elige un estado"]);
  });
});
