import { describe, expect, it } from "vitest";
import { erroresPorCampo } from "./comunes";
import { esquemaCliente } from "./cliente";
import { esquemaObra } from "./obra";

describe("esquemaCliente", () => {
  it("acepta un cliente con solo tipo y nombre", () => {
    const r = esquemaCliente.safeParse({ tipo: "PARTICULAR", nombre: "  Ana López " });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.nombre).toBe("Ana López");
      expect(r.data.email).toBeUndefined();
    }
  });

  it("rechaza el nombre vacío, el tipo desconocido y el email inválido", () => {
    const r = esquemaCliente.safeParse({ tipo: "OTRA_COSA", nombre: " ", email: "x@" });
    expect(r.success).toBe(false);
    if (!r.success) {
      const errores = erroresPorCampo(r.error);
      expect(errores.nombre).toEqual(["Obligatorio"]);
      expect(errores.tipo).toEqual(["Elige un tipo"]);
      expect(errores.email).toEqual(["Email no válido"]);
    }
  });
});

describe("esquemaObra", () => {
  const base = { clienteId: "c1", nombre: "Reforma baño", tipo: "REFORMA_INTEGRAL", estado: "PRESUPUESTANDO" };

  it("convierte las fechas y acepta las opcionales vacías", () => {
    const r = esquemaObra.safeParse({ ...base, fechaInicio: "2026-09-01", fechaFin: "" });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.fechaInicio).toEqual(new Date(Date.UTC(2026, 8, 1)));
      expect(r.data.fechaFin).toBeUndefined();
    }
  });

  it("rechaza una fecha de fin anterior a la de inicio", () => {
    const r = esquemaObra.safeParse({ ...base, fechaInicio: "2026-09-10", fechaFin: "2026-09-01" });
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(erroresPorCampo(r.error).fechaFin).toEqual([
        "La fecha de fin no puede ser anterior a la de inicio",
      ]);
    }
  });

  it("exige cliente y nombre", () => {
    const r = esquemaObra.safeParse({ ...base, clienteId: "", nombre: "" });
    expect(r.success).toBe(false);
    if (!r.success) {
      const errores = erroresPorCampo(r.error);
      expect(errores.clienteId).toEqual(["Elige un cliente"]);
      expect(errores.nombre).toEqual(["Obligatorio"]);
    }
  });
});
