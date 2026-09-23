// Valores de los enums de Prisma, sin depender del cliente generado
// (así se pueden usar en validación y en pruebas unitarias).

export const TIPOS_CLIENTE = ["PARTICULAR", "EMPRESA", "COMUNIDAD", "ORGANISMO_PUBLICO"] as const;
export type TipoCliente = (typeof TIPOS_CLIENTE)[number];

export const TIPOS_OBRA = [
  "FONTANERIA",
  "CLIMATIZACION",
  "AEROTERMIA",
  "CALDERAS",
  "SUELO_RADIANTE",
  "SANEAMIENTO",
  "VENTILACION",
  "REFORMA_INTEGRAL",
  "INDUSTRIAL",
  "LEGALIZACION",
  "OTRO",
] as const;
export type TipoObra = (typeof TIPOS_OBRA)[number];

export const ESTADOS_OBRA = [
  "PRESUPUESTANDO",
  "ACEPTADA",
  "EN_CURSO",
  "TERMINADA",
  "CERRADA",
  "CANCELADA",
] as const;
export type EstadoObra = (typeof ESTADOS_OBRA)[number];

export const ESTADOS_PRESUPUESTO = ["PENDIENTE_ENVIO", "ENVIADO", "ACEPTADO", "RECHAZADO"] as const;
export type EstadoPresupuesto = (typeof ESTADOS_PRESUPUESTO)[number];

export const TIPOS_CADUCIDAD = [
  "CARNET_RITE",
  "GASES_FLUORADOS",
  "SEGURO_RC",
  "SEGURO_VEHICULO",
  "ITV_VEHICULO",
  "PRESTAMO",
  "POLIZA",
  "OTRO",
] as const;
export type TipoCaducidad = (typeof TIPOS_CADUCIDAD)[number];

export const TIPOS_INSTALACION = ["GAS", "CALEFACCION", "OTRA"] as const;
export type TipoInstalacion = (typeof TIPOS_INSTALACION)[number];

export const ESTADOS_EXPEDIENTE = ["ABIERTO", "PRESENTADO", "CERRADO"] as const;
export type EstadoExpediente = (typeof ESTADOS_EXPEDIENTE)[number];

export const CATEGORIAS_GASTO = ["MATERIAL", "SUBCONTRATA", "ALQUILER_MAQUINARIA", "DESPLAZAMIENTO", "OTRO"] as const;
export type CategoriaGasto = (typeof CATEGORIAS_GASTO)[number];

export const TIPOS_DOCUMENTO_GASTO = ["ALBARAN", "FACTURA", "TICKET"] as const;
export type TipoDocumentoGasto = (typeof TIPOS_DOCUMENTO_GASTO)[number];

export const ESTADOS_OFERTA = ["SOLICITADA", "RECIBIDA", "ELEGIDA", "DESCARTADA"] as const;
export type EstadoOferta = (typeof ESTADOS_OFERTA)[number];
