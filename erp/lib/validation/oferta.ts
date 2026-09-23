import { z } from "zod";
import {
  fechaObligatoria,
  fechaOpcional,
  idObligatorio,
  importeCentimos,
  textoObligatorio,
  textoOpcional,
} from "./comunes";

export const esquemaOferta = z.object({
  obraId: idObligatorio("Elige una obra"),
  proveedorId: idObligatorio("Elige un proveedor"),
  descripcion: textoObligatorio(191),
  referencia: textoOpcional(100),
  fechaSolicitud: fechaObligatoria,
  notas: textoOpcional(2000),
});

export type DatosOferta = z.output<typeof esquemaOferta>;

// El importe solo entra al marcar la oferta como recibida.
export const esquemaRecibirOferta = z.object({
  importe: importeCentimos(),
  validaHasta: fechaOpcional,
  fecha: fechaOpcional,
});

export type DatosRecibirOferta = z.output<typeof esquemaRecibirOferta>;
