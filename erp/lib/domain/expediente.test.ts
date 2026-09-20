import { describe, expect, it } from "vitest";
import { ETIQUETAS_DOCUMENTO, documentosRequeridos, progreso } from "./expediente";

describe("documentosRequeridos", () => {
  it("pide los siete documentos estándar sin campaña", () => {
    expect(documentosRequeridos(false)).toEqual([
      "PLANTILLA_DATOS",
      "DNI_TITULAR",
      "AUTORIZACION",
      "FOTO_CHAPA_CALDERA",
      "PLANO",
      "REFERENCIA_CATASTRAL",
      "CONTACTO_TITULAR",
    ]);
  });

  it("añade el justificante bancario al final si es campaña", () => {
    const docs = documentosRequeridos(true);
    expect(docs).toHaveLength(8);
    expect(docs[7]).toBe("JUSTIFICANTE_BANCARIO");
  });
});

describe("ETIQUETAS_DOCUMENTO", () => {
  it("tiene una etiqueta legible para cada documento", () => {
    expect(ETIQUETAS_DOCUMENTO.FOTO_CHAPA_CALDERA).toBe("Foto de la chapa de la caldera");
    expect(ETIQUETAS_DOCUMENTO.CONTACTO_TITULAR).toBe("Teléfono y email del titular");
    expect(Object.keys(ETIQUETAS_DOCUMENTO)).toHaveLength(8);
  });
});

describe("progreso", () => {
  it("no está completo sin documentos", () => {
    expect(progreso([])).toEqual({ recibidos: 0, total: 0, completo: false });
  });

  it("cuenta los recibidos", () => {
    const docs = [
      { recibido: true },
      { recibido: true },
      { recibido: true },
      { recibido: false },
      { recibido: false },
      { recibido: false },
      { recibido: false },
    ];
    expect(progreso(docs)).toEqual({ recibidos: 3, total: 7, completo: false });
  });

  it("está completo cuando todos están recibidos", () => {
    expect(progreso([{ recibido: true }, { recibido: true }])).toEqual({
      recibidos: 2,
      total: 2,
      completo: true,
    });
  });
});
