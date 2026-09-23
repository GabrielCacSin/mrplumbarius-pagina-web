import { z } from "zod";
import {
  fechaObligatoria,
  fechaOpcional,
  idObligatorio,
  importeCentimos,
  textoObligatorio,
  textoOpcional,
} from "./comunes";

// El importe de un cobro incluye IVA: es lo que entra en el banco.
export const esquemaCobro = z.object({
  obraId: idObligatorio("Elige una obra"),
  presupuestoId: textoOpcional(50),
  concepto: textoObligatorio(191),
  importe: importeCentimos(),
  fechaVencimiento: fechaObligatoria,
  fechaCobro: fechaOpcional,
  referenciaFactura: textoOpcional(100),
  notas: textoOpcional(2000),
});

export type DatosCobro = z.output<typeof esquemaCobro>;
