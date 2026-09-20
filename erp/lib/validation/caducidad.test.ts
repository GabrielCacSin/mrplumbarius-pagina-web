import { describe, expect, it } from "vitest";
import { erroresPorCampo } from "./comunes";
import { esquemaCaducidad } from "./caducidad";

const valido = {
  tipo: "SEGURO_RC",
  titulo: "Seguro RC — Pablo",
  responsable: "",
  fechaVencimiento: "2026-12-31",
  avisoDias: "30",
  notas: "",
};

describe("esquemaCaducidad", () => {
  it("acepta una caducidad correcta y convierte fecha y días de aviso", () => {
    const r = esquemaCaducidad.safeParse(valido);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.fechaVencimiento).toEqual(new Date(Date.UTC(2026, 11, 31)));
      expect(r.data.avisoDias).toBe(30);
      expect(r.data.responsable).toBeUndefined();
    }
  });

  it("acepta cero días de aviso", () => {
    expect(esquemaCaducidad.safeParse({ ...valido, avisoDias: "0" }).success).toBe(true);
  });

  it("rechaza título vacío, tipo desconocido, fecha inválida y aviso fuera de rango", () => {
    const r = esquemaCaducidad.safeParse({
      ...valido,
      tipo: "INVENTADO",
      titulo: " ",
      fechaVencimiento: "31/12/2026",
      avisoDias: "400",
    });
    expect(r.success).toBe(false);
    if (!r.success) {
      const errores = erroresPorCampo(r.error);
      expect(errores.titulo).toEqual(["Obligatorio"]);
      expect(errores.tipo).toEqual(["Elige un tipo"]);
      expect(errores.fechaVencimiento).toEqual(["Fecha no válida"]);
      expect(errores.avisoDias).toEqual(["Máximo 365"]);
    }
  });
});
