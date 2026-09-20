import { describe, expect, it } from "vitest";
import { agruparCaducidades, clasificarCaducidad, textoDias } from "./caducidad";

const utc = (anio: number, mes1: number, dia: number) =>
  new Date(Date.UTC(anio, mes1 - 1, dia));
const hoy = utc(2026, 9, 20);

describe("clasificarCaducidad", () => {
  it("marca como vencida la que venció ayer", () => {
    expect(clasificarCaducidad({ fechaVencimiento: utc(2026, 9, 19), avisoDias: 30 }, hoy)).toEqual({
      clase: "VENCIDA",
      diasRestantes: -1,
    });
  });

  it("marca como próxima la que vence hoy", () => {
    expect(clasificarCaducidad({ fechaVencimiento: hoy, avisoDias: 30 }, hoy)).toEqual({
      clase: "PROXIMA",
      diasRestantes: 0,
    });
  });

  it("marca como próxima la que vence justo al final del aviso", () => {
    expect(clasificarCaducidad({ fechaVencimiento: utc(2026, 10, 20), avisoDias: 30 }, hoy)).toEqual({
      clase: "PROXIMA",
      diasRestantes: 30,
    });
  });

  it("marca como futura la que vence después del aviso", () => {
    expect(clasificarCaducidad({ fechaVencimiento: utc(2026, 10, 21), avisoDias: 30 }, hoy)).toEqual({
      clase: "FUTURA",
      diasRestantes: 31,
    });
  });
});

describe("agruparCaducidades", () => {
  it("separa en tres grupos ordenados por fecha ascendente", () => {
    const items = [
      { id: "futura", fechaVencimiento: utc(2027, 1, 1), avisoDias: 30 },
      { id: "proxima2", fechaVencimiento: utc(2026, 10, 10), avisoDias: 30 },
      { id: "vencida2", fechaVencimiento: utc(2026, 9, 1), avisoDias: 30 },
      { id: "proxima1", fechaVencimiento: utc(2026, 9, 25), avisoDias: 30 },
      { id: "vencida1", fechaVencimiento: utc(2026, 8, 1), avisoDias: 30 },
    ];

    const grupos = agruparCaducidades(items, hoy);

    expect(grupos.vencidas.map((c) => c.id)).toEqual(["vencida1", "vencida2"]);
    expect(grupos.proximas.map((c) => c.id)).toEqual(["proxima1", "proxima2"]);
    expect(grupos.futuras.map((c) => c.id)).toEqual(["futura"]);
    expect(grupos.proximas[0].diasRestantes).toBe(5);
  });

  it("devuelve grupos vacíos sin datos", () => {
    expect(agruparCaducidades([], hoy)).toEqual({ vencidas: [], proximas: [], futuras: [] });
  });
});

describe("textoDias", () => {
  it.each([
    [-4, "Venció hace 4 días"],
    [-1, "Venció ayer"],
    [0, "Vence hoy"],
    [1, "Vence mañana"],
    [12, "Vence en 12 días"],
  ])("describe %i días restantes como %s", (dias, esperado) => {
    expect(textoDias(dias)).toBe(esperado);
  });
});
