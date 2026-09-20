import Papa from "papaparse";
import {
  buscarDuplicados,
  normalizarEmail,
  normalizarNombre,
  normalizarTelefono,
  type ClienteComparable,
  type Motivo,
} from "./duplicados";

export const MAX_FILAS_IMPORTACION = 2000;

export type FilaCliente = {
  nombre: string;
  telefono: string | null;
  email: string | null;
  direccion: string | null;
  localidad: string | null;
};

export type ResultadoCsv = {
  delimitador: string;
  filas: { numeroLinea: number; datos: FilaCliente }[];
  invalidas: { numeroLinea: number; motivo: string }[];
  cabecerasNoReconocidas: string[];
};

export type FilaClasificada = {
  numeroLinea: number;
  datos: FilaCliente;
  estado: "nueva" | "duplicada";
  motivo?: string;
};

const SINONIMOS: Record<keyof FilaCliente, string[]> = {
  nombre: ["nombre", "cliente", "razon social"],
  telefono: ["telefono", "tel", "movil", "telf"],
  email: ["email", "correo", "e-mail", "mail"],
  direccion: ["direccion", "domicilio"],
  localidad: ["localidad", "poblacion", "ciudad"],
};

const EMAIL_VALIDO = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function decodificarCsv(bytes: Uint8Array): string {
  let texto: string;
  try {
    texto = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    texto = new TextDecoder("windows-1252").decode(bytes);
  }
  return texto.replace(/^﻿/, "");
}

function normalizarCabecera(cabecera: string): string {
  return normalizarNombre(cabecera);
}

function textoOpcional(valor: unknown): string | null {
  if (typeof valor !== "string") return null;
  const limpio = valor.trim();
  return limpio === "" ? null : limpio;
}

export function parsearCsvClientes(texto: string): ResultadoCsv | { error: string } {
  const resultado = Papa.parse<Record<string, string>>(texto, {
    header: true,
    skipEmptyLines: "greedy",
    delimitersToGuess: [",", ";", "\t"],
  });

  const cabeceras = resultado.meta.fields ?? [];
  const columnaDe = new Map<keyof FilaCliente, string>();
  const noReconocidas: string[] = [];

  for (const cabecera of cabeceras) {
    const normalizada = normalizarCabecera(cabecera);
    const campo = (Object.keys(SINONIMOS) as (keyof FilaCliente)[]).find((c) =>
      SINONIMOS[c].includes(normalizada),
    );
    if (campo && !columnaDe.has(campo)) columnaDe.set(campo, cabecera);
    else noReconocidas.push(cabecera);
  }

  if (!columnaDe.has("nombre")) {
    return { error: "El CSV necesita una columna de nombre (nombre, cliente o razón social)." };
  }
  if (resultado.data.length > MAX_FILAS_IMPORTACION) {
    return { error: `El CSV supera las ${MAX_FILAS_IMPORTACION} filas.` };
  }

  const filas: ResultadoCsv["filas"] = [];
  const invalidas: ResultadoCsv["invalidas"] = [];

  resultado.data.forEach((registro, indice) => {
    const numeroLinea = indice + 2;
    const valor = (campo: keyof FilaCliente) => {
      const columna = columnaDe.get(campo);
      return columna ? textoOpcional(registro[columna]) : null;
    };

    const nombre = valor("nombre");
    if (!nombre) {
      invalidas.push({ numeroLinea, motivo: "Falta el nombre" });
      return;
    }
    const email = normalizarEmail(valor("email"));
    if (email && !EMAIL_VALIDO.test(email)) {
      invalidas.push({ numeroLinea, motivo: "Email no válido" });
      return;
    }

    filas.push({
      numeroLinea,
      datos: {
        nombre,
        telefono: normalizarTelefono(valor("telefono")),
        email,
        direccion: valor("direccion"),
        localidad: valor("localidad"),
      },
    });
  });

  return {
    delimitador: resultado.meta.delimiter,
    filas,
    invalidas,
    cabecerasNoReconocidas: noReconocidas,
  };
}

const MOTIVOS_EXISTENTE: Record<Motivo, string> = {
  telefono: "Ya existe un cliente con el mismo teléfono",
  email: "Ya existe un cliente con el mismo email",
  nombre: "Ya existe un cliente con el mismo nombre",
};

const PRIORIDAD: Motivo[] = ["telefono", "email", "nombre"];

export function clasificarFilas(
  filas: ResultadoCsv["filas"],
  existentes: ClienteComparable[],
): FilaClasificada[] {
  const aceptadas: ClienteComparable[] = [];

  return filas.map((fila) => {
    const candidato: ClienteComparable = {
      nombre: fila.datos.nombre,
      telefono: fila.datos.telefono,
      email: fila.datos.email,
    };

    const contraBase = buscarDuplicados(candidato, existentes);
    if (contraBase.length > 0) {
      const motivo = PRIORIDAD.find((m) => contraBase[0].motivos.includes(m))!;
      return { ...fila, estado: "duplicada", motivo: MOTIVOS_EXISTENTE[motivo] };
    }

    if (buscarDuplicados(candidato, aceptadas).length > 0) {
      return { ...fila, estado: "duplicada", motivo: "Repetida en el fichero" };
    }

    aceptadas.push(candidato);
    return { ...fila, estado: "nueva" };
  });
}
