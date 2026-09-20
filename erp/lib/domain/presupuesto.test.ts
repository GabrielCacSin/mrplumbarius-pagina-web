import { describe, expect, it } from "vitest";
import {
  UMBRAL_SIN_RESPUESTA_DIAS,
  aplicarTransicion,
  diasSinRespuesta,
  estadoVisible,
  obraTrasAceptar,
  requiereSeguimiento,
  transicionesPermitidas,
  type PresupuestoBasico,
} from "./presupuesto";

const utc = (anio: number, mes1: number, dia: number) =>
  new Date(Date.UTC(anio, mes1 - 1, dia));
const hoy = utc(2026, 9, 20);

const enviado = (validoHasta: Date, fechaEnvio: Date): PresupuestoBasico => ({
  estado: "ENVIADO",
  validoHasta,
  fechaEnvio,
});

describe("estadoVisible", () => {
  it("muestra CADUCADO si está enviado y la validez ya pasó", () => {
    expect(estadoVisible(enviado(utc(2026, 9, 19), utc(2026, 8, 20)), hoy)).toBe("CADUCADO");
  });

  it("sigue ENVIADO el último día de validez", () => {
    expect(estadoVisible(enviado(hoy, utc(2026, 8, 20)), hoy)).toBe("ENVIADO");
  });

  it("no marca como caducado un presupuesto ya aceptado", () => {
    const aceptado: PresupuestoBasico = {
      estado: "ACEPTADO",
      validoHasta: utc(2026, 1, 1),
      fechaEnvio: utc(2025, 12, 1),
    };
    expect(estadoVisible(aceptado, hoy)).toBe("ACEPTADO");
  });
});

describe("diasSinRespuesta y requiereSeguimiento", () => {
  it("cuenta los días desde el envío mientras está ENVIADO", () => {
    expect(diasSinRespuesta(enviado(utc(2026, 12, 1), utc(2026, 9, 10)), hoy)).toBe(10);
  });

  it("es null si no está enviado", () => {
    const pendiente: PresupuestoBasico = {
      estado: "PENDIENTE_ENVIO",
      validoHasta: utc(2026, 12, 1),
      fechaEnvio: null,
    };
    expect(diasSinRespuesta(pendiente, hoy)).toBeNull();
  });

  it("exige seguimiento a partir del umbral", () => {
    expect(UMBRAL_SIN_RESPUESTA_DIAS).toBe(7);
    expect(requiereSeguimiento(enviado(utc(2026, 12, 1), utc(2026, 9, 14)), hoy)).toBe(false);
    expect(requiereSeguimiento(enviado(utc(2026, 12, 1), utc(2026, 9, 13)), hoy)).toBe(true);
  });
});

describe("transicionesPermitidas", () => {
  it("define el flujo de estados", () => {
    expect(transicionesPermitidas("PENDIENTE_ENVIO")).toEqual(["ENVIADO"]);
    expect(transicionesPermitidas("ENVIADO")).toEqual(["ACEPTADO", "RECHAZADO"]);
    expect(transicionesPermitidas("ACEPTADO")).toEqual(["ENVIADO"]);
    expect(transicionesPermitidas("RECHAZADO")).toEqual(["ENVIADO"]);
  });
});

describe("aplicarTransicion", () => {
  it("al enviar fija la fecha de envío y limpia la respuesta", () => {
    expect(
      aplicarTransicion(
        { estado: "PENDIENTE_ENVIO", fechaEnvio: null, fechaRespuesta: null },
        "ENVIADO",
        hoy,
      ),
    ).toEqual({ estado: "ENVIADO", fechaEnvio: hoy, fechaRespuesta: null });
  });

  it("al aceptar conserva el envío y fija la respuesta", () => {
    const envio = utc(2026, 9, 10);
    expect(
      aplicarTransicion({ estado: "ENVIADO", fechaEnvio: envio, fechaRespuesta: null }, "ACEPTADO", hoy),
    ).toEqual({ estado: "ACEPTADO", fechaEnvio: envio, fechaRespuesta: hoy });
  });

  it("al corregir de aceptado a enviado conserva el envío y borra la respuesta", () => {
    const envio = utc(2026, 9, 10);
    expect(
      aplicarTransicion({ estado: "ACEPTADO", fechaEnvio: envio, fechaRespuesta: hoy }, "ENVIADO", hoy),
    ).toEqual({ estado: "ENVIADO", fechaEnvio: envio, fechaRespuesta: null });
  });

  it("lanza un error si la transición no está permitida", () => {
    expect(() =>
      aplicarTransicion({ estado: "PENDIENTE_ENVIO", fechaEnvio: null, fechaRespuesta: null }, "ACEPTADO", hoy),
    ).toThrow("No se puede pasar de PENDIENTE_ENVIO a ACEPTADO");
  });
});

describe("obraTrasAceptar", () => {
  it("pasa la obra de PRESUPUESTANDO a ACEPTADA", () => {
    expect(obraTrasAceptar("PRESUPUESTANDO")).toBe("ACEPTADA");
  });

  it("no toca la obra en cualquier otro estado", () => {
    expect(obraTrasAceptar("EN_CURSO")).toBe("EN_CURSO");
  });
});
