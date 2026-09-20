import { z } from "zod";
import { ESTADOS_EXPEDIENTE, TIPOS_INSTALACION } from "../enums";
import { textoOpcional } from "./comunes";

export const esquemaNuevoExpediente = z.object({
  obraId: z.string().min(1, { error: "Elige una obra" }),
  tipoInstalacion: z.enum(TIPOS_INSTALACION, { error: "Elige un tipo" }),
  asociacion: textoOpcional(191),
  esCampana: z.preprocess((valor) => valor === "on" || valor === "true", z.boolean()),
  notas: textoOpcional(2000),
});

// La campaña no se puede cambiar después: define qué documentos exige el checklist.
export const esquemaEdicionExpediente = z.object({
  tipoInstalacion: z.enum(TIPOS_INSTALACION, { error: "Elige un tipo" }),
  estado: z.enum(ESTADOS_EXPEDIENTE, { error: "Elige un estado" }),
  asociacion: textoOpcional(191),
  notas: textoOpcional(2000),
});

export type DatosNuevoExpediente = z.output<typeof esquemaNuevoExpediente>;
export type DatosEdicionExpediente = z.output<typeof esquemaEdicionExpediente>;
