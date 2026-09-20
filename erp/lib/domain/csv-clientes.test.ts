import { describe, expect, it } from "vitest";
import {
  MAX_FILAS_IMPORTACION,
  clasificarFilas,
  decodificarCsv,
  parsearCsvClientes,
  type ResultadoCsv,
} from "./csv-clientes";

function ok(resultado: ResultadoCsv | { error: string }): ResultadoCsv {
  if ("error" in resultado) throw new Error(`Error inesperado: ${resultado.error}`);
  return resultado;
}

describe("decodificarCsv", () => {
  it("decodifica UTF-8 y quita el BOM", () => {
    const bytes = new TextEncoder().encode("﻿Nombre;Teléfono\nJosé;600");
    expect(decodificarCsv(bytes)).toBe("Nombre;Teléfono\nJosé;600");
  });

  it("recurre a windows-1252 si los bytes no son UTF-8 válido", () => {
    expect(decodificarCsv(Uint8Array.from([0x4a, 0x6f, 0x73, 0xe9]))).toBe("José");
  });
});

describe("parsearCsvClientes", () => {
  it("lee un CSV con punto y coma y normaliza teléfono y email", () => {
    const r = ok(parsearCsvClientes("Nombre;Teléfono;Email\nAna;600 11 22 33;ANA@X.ES"));
    expect(r.delimitador).toBe(";");
    expect(r.filas).toEqual([
      {
        numeroLinea: 2,
        datos: {
          nombre: "Ana",
          telefono: "600112233",
          email: "ana@x.es",
          direccion: null,
          localidad: null,
        },
      },
    ]);
  });

  it("lee un CSV con comas", () => {
    const r = ok(parsearCsvClientes("nombre,localidad\nLuis,Segovia"));
    expect(r.delimitador).toBe(",");
    expect(r.filas[0].datos.localidad).toBe("Segovia");
  });

  it("reconoce cabeceras con acentos, mayúsculas y sinónimos", () => {
    const r = ok(parsearCsvClientes("Razón Social;Móvil;Correo;Dirección;Población\nLuis;600111222;l@x.es;C/ Mayor 1;Cuéllar"));
    expect(r.filas[0].datos).toEqual({
      nombre: "Luis",
      telefono: "600111222",
      email: "l@x.es",
      direccion: "C/ Mayor 1",
      localidad: "Cuéllar",
    });
    expect(r.cabecerasNoReconocidas).toEqual([]);
  });

  it("informa de las cabeceras que no reconoce", () => {
    const r = ok(parsearCsvClientes("Nombre;Observaciones\nAna;algo"));
    expect(r.cabecerasNoReconocidas).toEqual(["Observaciones"]);
  });

  it("devuelve un error si no hay columna de nombre", () => {
    expect(parsearCsvClientes("Teléfono;Email\n600;a@x.es")).toEqual({
      error: "El CSV necesita una columna de nombre (nombre, cliente o razón social).",
    });
  });

  it("marca como inválidas las filas sin nombre y las de email incorrecto", () => {
    const r = ok(parsearCsvClientes("Nombre;Email\n;a@x.es\nPedro;no-es-email\nAna;ana@x.es"));
    expect(r.invalidas).toEqual([
      { numeroLinea: 2, motivo: "Falta el nombre" },
      { numeroLinea: 3, motivo: "Email no válido" },
    ]);
    expect(r.filas.map((f) => f.datos.nombre)).toEqual(["Ana"]);
    expect(r.filas[0].numeroLinea).toBe(4);
  });

  it("ignora las líneas en blanco", () => {
    const r = ok(parsearCsvClientes("Nombre\n\nAna\n\n"));
    expect(r.filas.map((f) => f.datos.nombre)).toEqual(["Ana"]);
  });

  it("rechaza ficheros con demasiadas filas", () => {
    const filas = Array.from({ length: MAX_FILAS_IMPORTACION + 1 }, (_, i) => `Cliente ${i}`);
    expect(parsearCsvClientes(["Nombre", ...filas].join("\n"))).toEqual({
      error: "El CSV supera las 2000 filas.",
    });
  });
});

describe("clasificarFilas", () => {
  const existentes = [{ nombre: "Ana López", telefono: "600112233", email: "ana@x.es" }];
  const fila = (
    numeroLinea: number,
    nombre: string,
    telefono: string | null = null,
    email: string | null = null,
  ) => ({
    numeroLinea,
    datos: { nombre, telefono, email, direccion: null, localidad: null },
  });

  it("marca como duplicada la fila que coincide con un cliente existente", () => {
    const [r] = clasificarFilas([fila(2, "Otra Persona", "600112233")], existentes);
    expect(r.estado).toBe("duplicada");
    expect(r.motivo).toBe("Ya existe un cliente con el mismo teléfono");
  });

  it("marca como duplicada la segunda aparición dentro del fichero", () => {
    const resultado = clasificarFilas(
      [fila(2, "Luis Gil", "611000111"), fila(3, "Luis Gil", "611000111")],
      existentes,
    );
    expect(resultado.map((r) => r.estado)).toEqual(["nueva", "duplicada"]);
    expect(resultado[1].motivo).toBe("Repetida en el fichero");
  });

  it("marca como nueva la fila sin coincidencias", () => {
    const [r] = clasificarFilas([fila(2, "Nuevo Cliente", "622333444")], existentes);
    expect(r.estado).toBe("nueva");
    expect(r.motivo).toBeUndefined();
  });
});
