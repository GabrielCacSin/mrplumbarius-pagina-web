import { describe, expect, it } from "vitest";
import { erroresPorCampo } from "./comunes";
import { esquemaOferta, esquemaRecibirOferta } from "./oferta";

const valida = {
  obraId: "obra1",
  proveedorId: "prov1",
  descripcion: "Calderas 3 viviendas",
  referencia: "",
  fechaSolicitud: "2026-09-23",
  notas: "",
};

describe("esquemaOferta", () => {
  it("acepta una solicitud correcta", () => {
    const r = esquemaOferta.safeParse(valida);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.referencia).toBeUndefined();
      expect(r.data.fechaSolicitud).toEqual(new Date(Date.UTC(2026, 8, 23)));
    }
  });

  it("exige obra, proveedor y descripción", () => {
    for (const campo of ["obraId", "proveedorId", "descripcion"] as const) {
      const r = esquemaOferta.safeParse({ ...valida, [campo]: " " });
      expect(r.success).toBe(false);
      if (!r.success) expect(erroresPorCampo(r.error)[campo]).toBeDefined();
    }
  });

  it("rechaza una fecha inexistente", () => {
    const r = esquemaOferta.safeParse({ ...valida, fechaSolicitud: "2026-02-31" });
    expect(r.success).toBe(false);
  });
});

describe("esquemaRecibirOferta", () => {
  it("convierte el importe a céntimos y deja la validez opcional", () => {
    const r = esquemaRecibirOferta.safeParse({ importe: "2.600,00", validaHasta: "", fecha: "" });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.importe).toBe(260000);
      expect(r.data.validaHasta).toBeUndefined();
      expect(r.data.fecha).toBeUndefined();
    }
  });

  it("rechaza importe cero, vacío o no numérico", () => {
    for (const importe of ["0", "", "abc"]) {
      expect(esquemaRecibirOferta.safeParse({ importe }).success).toBe(false);
    }
  });
});
