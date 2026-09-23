import { describe, expect, it } from "vitest";
import type { EstadoOferta } from "../enums";
import {
  aplicarTransicionOferta,
  diasSinRespuestaOferta,
  ofertaMasBarata,
  requiereSeguimientoOferta,
  transicionesOferta,
} from "./oferta";

const hoy = new Date(Date.UTC(2026, 8, 23));
const dia = (n: number) => new Date(Date.UTC(2026, 8, 23 + n));
const base: {
  estado: EstadoOferta;
  importeCentimos: number | null;
  fechaSolicitud: Date;
  fechaRespuesta: Date | null;
} = { estado: "SOLICITADA", importeCentimos: null, fechaSolicitud: dia(-5), fechaRespuesta: null };

describe("transiciones de oferta", () => {
  it("lista las transiciones permitidas", () => {
    expect(transicionesOferta("SOLICITADA")).toEqual(["RECIBIDA", "DESCARTADA"]);
    expect(transicionesOferta("RECIBIDA")).toEqual(["ELEGIDA", "DESCARTADA"]);
    expect(transicionesOferta("ELEGIDA")).toEqual(["RECIBIDA"]);
    expect(transicionesOferta("DESCARTADA")).toEqual(["RECIBIDA"]);
  });

  it("recibir exige importe y fija la fecha de respuesta", () => {
    expect(() => aplicarTransicionOferta(base, "RECIBIDA", hoy)).toThrow();
    expect(() => aplicarTransicionOferta(base, "RECIBIDA", hoy, { importeCentimos: 0 })).toThrow();
    expect(aplicarTransicionOferta(base, "RECIBIDA", hoy, { importeCentimos: 250000, validaHasta: dia(30) })).toEqual({
      estado: "RECIBIDA",
      importeCentimos: 250000,
      fechaRespuesta: hoy,
      validaHasta: dia(30),
    });
  });

  it("elegir y descartar solo cambian el estado", () => {
    const recibida = { ...base, estado: "RECIBIDA" as const, importeCentimos: 1000, fechaRespuesta: dia(-1) };
    expect(aplicarTransicionOferta(recibida, "ELEGIDA", hoy)).toEqual({ estado: "ELEGIDA" });
    expect(aplicarTransicionOferta(recibida, "DESCARTADA", hoy)).toEqual({ estado: "DESCARTADA" });
  });

  it("volver a recibida conserva importe y fecha de respuesta existentes", () => {
    const elegida = { ...base, estado: "ELEGIDA" as const, importeCentimos: 1000, fechaRespuesta: dia(-1) };
    expect(aplicarTransicionOferta(elegida, "RECIBIDA", hoy)).toEqual({
      estado: "RECIBIDA",
      importeCentimos: 1000,
      fechaRespuesta: dia(-1),
    });
  });

  it("rechaza transiciones ilegales", () => {
    expect(() => aplicarTransicionOferta(base, "ELEGIDA", hoy)).toThrow();
  });
});

describe("seguimiento de ofertas", () => {
  it("cuenta días solo mientras está solicitada", () => {
    expect(diasSinRespuestaOferta(base, hoy)).toBe(5);
    expect(diasSinRespuestaOferta({ ...base, estado: "RECIBIDA" }, hoy)).toBeNull();
  });
  it("pide seguimiento a partir de 3 días", () => {
    expect(requiereSeguimientoOferta({ ...base, fechaSolicitud: dia(-2) }, hoy)).toBe(false);
    expect(requiereSeguimientoOferta({ ...base, fechaSolicitud: dia(-3) }, hoy)).toBe(true);
  });
});

describe("ofertaMasBarata", () => {
  it("elige la de menor importe entre recibidas y elegidas con importe", () => {
    expect(
      ofertaMasBarata([
        { id: "a", estado: "RECIBIDA", importeCentimos: 3000 },
        { id: "b", estado: "ELEGIDA", importeCentimos: 2500 },
        { id: "c", estado: "DESCARTADA", importeCentimos: 100 },
        { id: "d", estado: "SOLICITADA", importeCentimos: null },
      ]),
    ).toBe("b");
  });
  it("devuelve null si no hay ninguna comparable", () => {
    expect(ofertaMasBarata([{ id: "d", estado: "SOLICITADA", importeCentimos: null }])).toBeNull();
  });
});
