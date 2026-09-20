export type TipoDocumento =
  | "PLANTILLA_DATOS"
  | "DNI_TITULAR"
  | "AUTORIZACION"
  | "FOTO_CHAPA_CALDERA"
  | "PLANO"
  | "REFERENCIA_CATASTRAL"
  | "CONTACTO_TITULAR"
  | "JUSTIFICANTE_BANCARIO";

export const ETIQUETAS_DOCUMENTO: Record<TipoDocumento, string> = {
  PLANTILLA_DATOS: "Plantilla de datos",
  DNI_TITULAR: "DNI del titular",
  AUTORIZACION: "Autorización",
  FOTO_CHAPA_CALDERA: "Foto de la chapa de la caldera",
  PLANO: "Plano",
  REFERENCIA_CATASTRAL: "Referencia catastral",
  CONTACTO_TITULAR: "Teléfono y email del titular",
  JUSTIFICANTE_BANCARIO: "Justificante bancario",
};

const ESTANDAR: TipoDocumento[] = [
  "PLANTILLA_DATOS",
  "DNI_TITULAR",
  "AUTORIZACION",
  "FOTO_CHAPA_CALDERA",
  "PLANO",
  "REFERENCIA_CATASTRAL",
  "CONTACTO_TITULAR",
];

export function documentosRequeridos(esCampana: boolean): TipoDocumento[] {
  return esCampana ? [...ESTANDAR, "JUSTIFICANTE_BANCARIO"] : [...ESTANDAR];
}

export function progreso(docs: { recibido: boolean }[]): {
  recibidos: number;
  total: number;
  completo: boolean;
} {
  const recibidos = docs.filter((d) => d.recibido).length;
  return { recibidos, total: docs.length, completo: docs.length > 0 && recibidos === docs.length };
}
