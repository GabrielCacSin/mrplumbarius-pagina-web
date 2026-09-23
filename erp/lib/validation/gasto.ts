import { z } from "zod";
import { validarIvaGasto } from "../domain/iva";
import { CATEGORIAS_GASTO, TIPOS_DOCUMENTO_GASTO } from "../enums";
import {
  enteroEnRango,
  fechaObligatoria,
  fechaOpcional,
  idObligatorio,
  importeCentimos,
  textoObligatorio,
  textoOpcional,
} from "./comunes";

export const esquemaGasto = z
  .object({
    obraId: idObligatorio("Elige una obra"),
    proveedorId: textoOpcional(50),
    concepto: textoObligatorio(191),
    categoria: z.enum(CATEGORIAS_GASTO, { error: "Categoría no válida" }),
    tipoDocumento: z.enum(TIPOS_DOCUMENTO_GASTO, { error: "Tipo de documento no válido" }),
    referenciaDocumento: textoOpcional(100),
    fecha: fechaObligatoria,
    base: importeCentimos({ permitirCero: true }),
    ivaPorcentaje: enteroEnRango(0, 100),
    vencimientoPago: fechaOpcional,
    fechaPago: fechaOpcional,
    notas: textoOpcional(2000),
  })
  .superRefine((datos, ctx) => {
    const mensaje = validarIvaGasto(datos.ivaPorcentaje);
    if (mensaje) ctx.addIssue({ code: "custom", message: mensaje, path: ["ivaPorcentaje"] });
  });

export type DatosGasto = z.output<typeof esquemaGasto>;
