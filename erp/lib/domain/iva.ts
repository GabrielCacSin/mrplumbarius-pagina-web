export const IVA_PERMITIDOS = [10, 21] as const;

// Devuelve null si es válido o el mensaje de error.
export function validarIva(ivaPorcentaje: number, justificanteIva10: boolean): string | null {
  if (!(IVA_PERMITIDOS as readonly number[]).includes(ivaPorcentaje)) {
    return "El IVA debe ser del 10 % o del 21 %.";
  }
  if (ivaPorcentaje === 10 && !justificanteIva10) {
    return "El IVA del 10 % exige marcar que el cliente aporta contrato o certificado de autopromoción.";
  }
  return null;
}
