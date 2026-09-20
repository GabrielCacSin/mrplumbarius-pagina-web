import { z } from "zod";
import { eurosACentimos } from "../domain/dinero";
import { validarIva } from "../domain/iva";
import { enteroEnRango, fechaObligatoria, textoOpcional } from "./comunes";

const importeEnCentimos = z
  .string()
  .refine((texto) => {
    const centimos = eurosACentimos(texto);
    return centimos !== null && centimos > 0;
  }, { error: "Importe no válido" })
  .transform((texto) => eurosACentimos(texto)!);

export const esquemaPresupuesto = z
  .object({
    obraId: z.string().min(1, { error: "Elige una obra" }),
    referencia: textoOpcional(50),
    fechaEmision: fechaObligatoria,
    validezDias: enteroEnRango(1, 365),
    base: importeEnCentimos,
    ivaPorcentaje: enteroEnRango(1, 100),
    justificanteIva10: z.preprocess((valor) => valor === "on" || valor === "true", z.boolean()),
    notas: textoOpcional(2000),
  })
  .superRefine((datos, ctx) => {
    const mensaje = validarIva(datos.ivaPorcentaje, datos.justificanteIva10);
    if (mensaje) ctx.addIssue({ code: "custom", message: mensaje, path: ["ivaPorcentaje"] });
  });

export type DatosPresupuesto = z.output<typeof esquemaPresupuesto>;
