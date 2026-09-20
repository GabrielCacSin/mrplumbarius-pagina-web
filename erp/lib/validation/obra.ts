import { z } from "zod";
import { ESTADOS_OBRA, TIPOS_OBRA } from "../enums";
import { fechaOpcional, textoObligatorio, textoOpcional } from "./comunes";

export const esquemaObra = z
  .object({
    clienteId: z.string().min(1, { error: "Elige un cliente" }),
    nombre: textoObligatorio(191),
    direccion: textoOpcional(191),
    localidad: textoOpcional(100),
    tipo: z.enum(TIPOS_OBRA, { error: "Elige un tipo" }),
    estado: z.enum(ESTADOS_OBRA, { error: "Elige un estado" }),
    fechaInicio: fechaOpcional,
    fechaFin: fechaOpcional,
    notas: textoOpcional(2000),
  })
  .refine((d) => !d.fechaInicio || !d.fechaFin || d.fechaFin >= d.fechaInicio, {
    error: "La fecha de fin no puede ser anterior a la de inicio",
    path: ["fechaFin"],
  });

export type DatosObra = z.output<typeof esquemaObra>;
