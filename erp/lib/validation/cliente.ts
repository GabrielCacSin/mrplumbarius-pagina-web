import { z } from "zod";
import { TIPOS_CLIENTE } from "../enums";
import { emailOpcional, textoObligatorio, textoOpcional } from "./comunes";

export const esquemaCliente = z.object({
  tipo: z.enum(TIPOS_CLIENTE, { error: "Elige un tipo" }),
  nombre: textoObligatorio(191),
  telefono: textoOpcional(30),
  email: emailOpcional,
  direccion: textoOpcional(191),
  localidad: textoOpcional(100),
  notas: textoOpcional(2000),
});

export type DatosCliente = z.output<typeof esquemaCliente>;
