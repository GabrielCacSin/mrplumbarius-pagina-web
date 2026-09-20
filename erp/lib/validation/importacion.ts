import { z } from "zod";
import { MAX_FILAS_IMPORTACION } from "../domain/csv-clientes";
import { normalizarEmail, normalizarTelefono } from "../domain/duplicados";

// El paso de confirmar recibe las filas desde un campo oculto del navegador: no se confía
// en ellas y se validan y normalizan de nuevo antes de guardar nada.
const filaImportacion = z.object({
  nombre: z.string().trim().min(1).max(191),
  telefono: z.string().max(30).nullable().transform((t) => normalizarTelefono(t)),
  email: z.string().trim().pipe(z.email().max(191)).nullable().transform((e) => normalizarEmail(e)),
  direccion: z.string().max(191).nullable(),
  localidad: z.string().max(100).nullable(),
});

export const esquemaFilasImportacion = z.array(filaImportacion).max(MAX_FILAS_IMPORTACION);

export type FilaImportacion = z.output<typeof filaImportacion>;
