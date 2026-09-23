import { z } from "zod";
import { emailOpcional, textoObligatorio, textoOpcional } from "./comunes";

export const esquemaProveedor = z.object({
  nombre: textoObligatorio(191),
  telefono: textoOpcional(30),
  email: emailOpcional,
  notas: textoOpcional(2000),
});

export type DatosProveedor = z.output<typeof esquemaProveedor>;
