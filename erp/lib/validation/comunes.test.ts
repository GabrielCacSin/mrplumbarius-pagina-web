import { describe, expect, it } from "vitest";
import { z } from "zod";
import { erroresPorCampo, textoObligatorio, textoOpcional } from "./comunes";

describe("textoOpcional", () => {
  const esquema = z.object({ campo: textoOpcional(10) });

  it("convierte la cadena vacía en undefined", () => {
    const r = esquema.safeParse({ campo: "   " });
    expect(r.success && r.data.campo).toBeUndefined();
  });

  it("acepta que el campo falte", () => {
    expect(esquema.safeParse({}).success).toBe(true);
  });

  it("recorta los espacios", () => {
    const r = esquema.safeParse({ campo: "  hola " });
    expect(r.success && r.data.campo).toBe("hola");
  });

  it("rechaza textos demasiado largos", () => {
    expect(esquema.safeParse({ campo: "x".repeat(11) }).success).toBe(false);
  });
});

describe("textoObligatorio y erroresPorCampo", () => {
  const esquema = z.object({ nombre: textoObligatorio(5) });

  it("rechaza el texto vacío con el mensaje por defecto", () => {
    const r = esquema.safeParse({ nombre: "  " });
    expect(r.success).toBe(false);
    if (!r.success) expect(erroresPorCampo(r.error)).toEqual({ nombre: ["Obligatorio"] });
  });

  it("indica el máximo de caracteres", () => {
    const r = esquema.safeParse({ nombre: "abcdef" });
    if (!r.success) expect(erroresPorCampo(r.error).nombre).toEqual(["Máximo 5 caracteres"]);
    else throw new Error("debería fallar");
  });
});
