import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  emailOpcional,
  enteroEnRango,
  erroresPorCampo,
  fechaObligatoria,
  fechaOpcional,
  textoObligatorio,
  textoOpcional,
} from "./comunes";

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

describe("fechaObligatoria y fechaOpcional", () => {
  it("convierten una fecha ISO en Date UTC", () => {
    const r = z.object({ f: fechaObligatoria }).safeParse({ f: "2026-09-20" });
    expect(r.success && r.data.f).toEqual(new Date(Date.UTC(2026, 8, 20)));
  });

  it("rechazan fechas que no existen", () => {
    const r = z.object({ f: fechaObligatoria }).safeParse({ f: "2026-02-30" });
    expect(r.success).toBe(false);
    if (!r.success) expect(erroresPorCampo(r.error).f).toEqual(["Fecha no válida"]);
  });

  it("la opcional acepta vacío y devuelve undefined", () => {
    const r = z.object({ f: fechaOpcional }).safeParse({ f: "" });
    expect(r.success && r.data.f).toBeUndefined();
  });

  it("la opcional también valida cuando viene informada", () => {
    expect(z.object({ f: fechaOpcional }).safeParse({ f: "no-es-fecha" }).success).toBe(false);
  });
});

describe("enteroEnRango", () => {
  const esquema = z.object({ dias: enteroEnRango(1, 365) });

  it("convierte el texto en número entero", () => {
    const r = esquema.safeParse({ dias: "30" });
    expect(r.success && r.data.dias).toBe(30);
  });

  it("rechaza vacío, decimales y fuera de rango", () => {
    expect(esquema.safeParse({ dias: "" }).success).toBe(false);
    expect(esquema.safeParse({ dias: "1.5" }).success).toBe(false);
    expect(esquema.safeParse({ dias: "0" }).success).toBe(false);
    expect(esquema.safeParse({ dias: "366" }).success).toBe(false);
  });
});

describe("emailOpcional", () => {
  const esquema = z.object({ email: emailOpcional });

  it("acepta vacío", () => {
    const r = esquema.safeParse({ email: "" });
    expect(r.success && r.data.email).toBeUndefined();
  });

  it("acepta un email válido recortado", () => {
    const r = esquema.safeParse({ email: " ana@x.es " });
    expect(r.success && r.data.email).toBe("ana@x.es");
  });

  it("rechaza un email inválido", () => {
    const r = esquema.safeParse({ email: "ana@" });
    expect(r.success).toBe(false);
    if (!r.success) expect(erroresPorCampo(r.error).email).toEqual(["Email no válido"]);
  });
});
