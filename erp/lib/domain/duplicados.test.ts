import { describe, expect, it } from "vitest";
import {
  buscarDuplicados,
  normalizarEmail,
  normalizarNombre,
  normalizarTelefono,
  type ClienteComparable,
} from "./duplicados";

describe("normalizarTelefono", () => {
  it.each([
    ["+34 600 11 22 33", "600112233"],
    ["0034600112233", "600112233"],
    ["600-11-22-33", "600112233"],
    ["(921) 44 55 66", "921445566"],
    ["+44 7911 123456", "447911123456"],
  ])("normaliza %s", (entrada, esperado) => {
    expect(normalizarTelefono(entrada)).toBe(esperado);
  });

  it.each(["", "abc", null, undefined])("devuelve null para %j", (entrada) => {
    expect(normalizarTelefono(entrada)).toBeNull();
  });
});

describe("normalizarEmail", () => {
  it("recorta y pasa a minúsculas", () => {
    expect(normalizarEmail("  Ana@X.ES ")).toBe("ana@x.es");
  });

  it.each(["", "   ", null, undefined])("devuelve null para %j", (entrada) => {
    expect(normalizarEmail(entrada)).toBeNull();
  });
});

describe("normalizarNombre", () => {
  it("quita acentos, mayúsculas y espacios de más", () => {
    expect(normalizarNombre("  José   Pérez ")).toBe("jose perez");
  });
});

describe("buscarDuplicados", () => {
  const existentes: ClienteComparable[] = [
    { id: "1", nombre: "Ana López", telefono: "600112233", email: "ana@x.es" },
    { id: "2", nombre: "Comunidad Los Pinos", telefono: null, email: null },
    { id: "3", nombre: "Otro Cliente", telefono: null, email: null },
  ];

  it("detecta el mismo teléfono con distinto formato", () => {
    const resultado = buscarDuplicados(
      { nombre: "Pedro", telefono: "600112233", email: null },
      existentes,
    );
    expect(resultado).toEqual([{ existente: existentes[0], motivos: ["telefono"] }]);
  });

  it("detecta el mismo email sin importar mayúsculas", () => {
    const resultado = buscarDuplicados(
      { nombre: "Pedro", telefono: null, email: "ANA@x.es" },
      existentes,
    );
    expect(resultado[0].motivos).toEqual(["email"]);
  });

  it("detecta el mismo nombre ignorando acentos y mayúsculas", () => {
    const resultado = buscarDuplicados(
      { nombre: "comunidad los pinos", telefono: null, email: null },
      existentes,
    );
    expect(resultado).toEqual([{ existente: existentes[1], motivos: ["nombre"] }]);
  });

  it("agrupa varios motivos en una sola coincidencia", () => {
    const resultado = buscarDuplicados(
      { nombre: "ANA LOPEZ", telefono: "600112233", email: null },
      existentes,
    );
    expect(resultado).toHaveLength(1);
    expect(resultado[0].motivos).toEqual(["telefono", "nombre"]);
  });

  it("ignora al propio cliente al editar", () => {
    const resultado = buscarDuplicados(
      { id: "1", nombre: "Ana López", telefono: "600112233", email: "ana@x.es" },
      existentes,
    );
    expect(resultado).toEqual([]);
  });

  it("no considera duplicados dos teléfonos vacíos", () => {
    const resultado = buscarDuplicados(
      { nombre: "Nadie Distinto", telefono: null, email: null },
      existentes,
    );
    expect(resultado).toEqual([]);
  });
});
