import { describe, expect, it } from "vitest";
import {
  diasEntre,
  fechaAInput,
  formatearFecha,
  hoyMadrid,
  parseFecha,
  sumarDias,
} from "./fechas";

const utc = (anio: number, mes1: number, dia: number) =>
  new Date(Date.UTC(anio, mes1 - 1, dia));

describe("hoyMadrid", () => {
  it("devuelve el día siguiente cuando en Madrid ya ha pasado la medianoche (verano)", () => {
    expect(hoyMadrid(new Date("2026-09-20T23:30:00Z"))).toEqual(utc(2026, 9, 21));
  });

  it("devuelve el día siguiente cuando en Madrid ya ha pasado la medianoche (invierno)", () => {
    expect(hoyMadrid(new Date("2026-01-15T23:30:00Z"))).toEqual(utc(2026, 1, 16));
  });

  it("devuelve el mismo día a media mañana", () => {
    expect(hoyMadrid(new Date("2026-09-20T10:00:00Z"))).toEqual(utc(2026, 9, 20));
  });
});

describe("sumarDias", () => {
  it("cruza el fin de mes", () => {
    expect(sumarDias(utc(2026, 1, 31), 1)).toEqual(utc(2026, 2, 1));
  });

  it("admite días negativos", () => {
    expect(sumarDias(utc(2026, 3, 1), -1)).toEqual(utc(2026, 2, 28));
  });
});

describe("diasEntre", () => {
  it("cuenta los días hacia delante", () => {
    expect(diasEntre(utc(2026, 9, 20), utc(2026, 9, 27))).toBe(7);
  });

  it("devuelve negativo hacia atrás", () => {
    expect(diasEntre(utc(2026, 9, 27), utc(2026, 9, 20))).toBe(-7);
  });
});

describe("formatearFecha y fechaAInput", () => {
  it("formatea dd/mm/aaaa con ceros", () => {
    expect(formatearFecha(utc(2026, 9, 5))).toBe("05/09/2026");
  });

  it("formatea aaaa-mm-dd para inputs de fecha", () => {
    expect(fechaAInput(utc(2026, 9, 5))).toBe("2026-09-05");
  });
});

describe("parseFecha", () => {
  it("lee una fecha ISO válida", () => {
    expect(parseFecha("2026-09-20")).toEqual(utc(2026, 9, 20));
  });

  it("rechaza fechas que no existen", () => {
    expect(parseFecha("2026-02-30")).toBeNull();
  });

  it("rechaza cadenas vacías o con otro formato", () => {
    expect(parseFecha("")).toBeNull();
    expect(parseFecha("20/09/2026")).toBeNull();
  });
});
