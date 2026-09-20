import { z } from "zod";
import { parseFecha } from "../domain/fechas";

export const textoObligatorio = (max: number, mensaje = "Obligatorio") =>
  z
    .string()
    .trim()
    .min(1, { error: mensaje })
    .max(max, { error: `Máximo ${max} caracteres` });

// Los formularios envían "" para los campos vacíos: se normaliza a undefined.
const vacioAUndefined = (valor: unknown) =>
  typeof valor === "string" && valor.trim() === "" ? undefined : valor;

export const textoOpcional = (max: number) =>
  z.preprocess(
    vacioAUndefined,
    z
      .string()
      .trim()
      .max(max, { error: `Máximo ${max} caracteres` })
      .optional(),
  );

export const emailOpcional = z.preprocess(
  (valor) => {
    const v = vacioAUndefined(valor);
    return typeof v === "string" ? v.trim() : v;
  },
  z.email({ error: "Email no válido" }).max(191, { error: "Máximo 191 caracteres" }).optional(),
);

const fechaISO = z
  .string()
  .refine((texto) => parseFecha(texto) !== null, { error: "Fecha no válida" })
  .transform((texto) => parseFecha(texto)!);

export const fechaObligatoria = fechaISO;

export const fechaOpcional = z.preprocess(vacioAUndefined, fechaISO.optional());

export const enteroEnRango = (min: number, max: number) =>
  z.preprocess(
    vacioAUndefined,
    z.coerce
      .number({ error: "Debe ser un número" })
      .int({ error: "Debe ser un número entero" })
      .min(min, { error: `Mínimo ${min}` })
      .max(max, { error: `Máximo ${max}` }),
  );

export function erroresPorCampo(error: z.ZodError): Record<string, string[] | undefined> {
  return z.flattenError(error).fieldErrors;
}
