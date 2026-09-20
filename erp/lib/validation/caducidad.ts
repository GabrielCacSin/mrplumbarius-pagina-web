import { z } from "zod";
import { TIPOS_CADUCIDAD } from "../enums";
import { enteroEnRango, fechaObligatoria, textoObligatorio, textoOpcional } from "./comunes";

export const esquemaCaducidad = z.object({
  tipo: z.enum(TIPOS_CADUCIDAD, { error: "Elige un tipo" }),
  titulo: textoObligatorio(191),
  responsable: textoOpcional(100),
  fechaVencimiento: fechaObligatoria,
  avisoDias: enteroEnRango(0, 365),
  notas: textoOpcional(2000),
});

export type DatosCaducidad = z.output<typeof esquemaCaducidad>;
