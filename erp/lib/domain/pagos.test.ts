import { describe, expect, it } from "vitest";
import { agruparVencimientos, estadoVencimiento, resumenCobros } from "./pagos";

const hoy = new Date(Date.UTC(2026, 8, 23));
const dia = (n: number) => new Date(Date.UTC(2026, 8, 23 + n));

describe("estadoVencimiento", () => {
  it("PAGADO si hay fecha de pago, aunque haya vencido", () => {
    expect(estadoVencimiento({ pagadoEl: dia(-1), vencimiento: dia(-10) }, hoy)).toBe("PAGADO");
  });
  it("VENCIDO si el vencimiento es anterior a hoy", () => {
    expect(estadoVencimiento({ pagadoEl: null, vencimiento: dia(-1) }, hoy)).toBe("VENCIDO");
  });
  it("hoy no está vencido; vence dentro de 0 a 7 días es PROXIMO", () => {
    expect(estadoVencimiento({ pagadoEl: null, vencimiento: dia(0) }, hoy)).toBe("PROXIMO");
    expect(estadoVencimiento({ pagadoEl: null, vencimiento: dia(7) }, hoy)).toBe("PROXIMO");
  });
  it("PENDIENTE si vence en más de 7 días o no tiene vencimiento", () => {
    expect(estadoVencimiento({ pagadoEl: null, vencimiento: dia(8) }, hoy)).toBe("PENDIENTE");
    expect(estadoVencimiento({ pagadoEl: null, vencimiento: null }, hoy)).toBe("PENDIENTE");
  });
});

describe("agruparVencimientos", () => {
  it("excluye pagados, separa vencidos, próximos y otros, y ordena por fecha", () => {
    const items = [
      { id: "a", pagadoEl: null, vencimiento: dia(30) },
      { id: "b", pagadoEl: null, vencimiento: dia(-2) },
      { id: "c", pagadoEl: dia(-1), vencimiento: dia(-9) },
      { id: "d", pagadoEl: null, vencimiento: dia(3) },
      { id: "e", pagadoEl: null, vencimiento: dia(-9) },
      { id: "f", pagadoEl: null, vencimiento: null },
    ];
    const grupos = agruparVencimientos(items, hoy);
    expect(grupos.vencidos.map((i) => i.id)).toEqual(["e", "b"]);
    expect(grupos.proximos.map((i) => i.id)).toEqual(["d"]);
    expect(grupos.otros.map((i) => i.id)).toEqual(["a", "f"]);
    expect(grupos.vencidos[0].dias).toBe(-9);
    expect(grupos.otros[1].dias).toBeNull();
  });
});

describe("resumenCobros", () => {
  it("separa lo programado, lo cobrado, lo pendiente y lo que falta por programar", () => {
    expect(
      resumenCobros(121000, [
        { importeCentimos: 60500, cobrado: true },
        { importeCentimos: 30250, cobrado: false },
      ]),
    ).toEqual({ programadoCentimos: 90750, cobradoCentimos: 60500, pendienteCentimos: 30250, sinProgramarCentimos: 30250 });
  });

  it("sin cobros todo el total aceptado queda sin programar", () => {
    expect(resumenCobros(121000, [])).toEqual({
      programadoCentimos: 0,
      cobradoCentimos: 0,
      pendienteCentimos: 0,
      sinProgramarCentimos: 121000,
    });
  });

  it("nunca devuelve un importe sin programar negativo", () => {
    expect(resumenCobros(1000, [{ importeCentimos: 5000, cobrado: false }]).sinProgramarCentimos).toBe(0);
  });
});
