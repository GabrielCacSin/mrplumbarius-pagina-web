import { z } from "zod";

export const textoObligatorio = (max: number, mensaje = "Obligatorio") =>
  z
    .string()
    .trim()
    .min(1, { error: mensaje })
    .max(max, { error: `Máximo ${max} caracteres` });

// Los formularios envían "" para los campos vacíos: se normaliza a undefined.
export const textoOpcional = (max: number) =>
  z.preprocess(
    (valor) => (typeof valor === "string" && valor.trim() === "" ? undefined : valor),
    z
      .string()
      .trim()
      .max(max, { error: `Máximo ${max} caracteres` })
      .optional(),
  );

export function erroresPorCampo(error: z.ZodError): Record<string, string[] | undefined> {
  return z.flattenError(error).fieldErrors;
}
