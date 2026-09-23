import type {
  CategoriaGasto,
  EstadoExpediente,
  EstadoOferta,
  EstadoObra,
  EstadoPresupuesto,
  TipoCaducidad,
  TipoCliente,
  TipoDocumentoGasto,
  TipoInstalacion,
  TipoObra,
} from "./enums";

export const ETIQUETAS_TIPO_CLIENTE: Record<TipoCliente, string> = {
  PARTICULAR: "Particular",
  EMPRESA: "Empresa / constructora",
  COMUNIDAD: "Comunidad de propietarios",
  ORGANISMO_PUBLICO: "Organismo público",
};

export const ETIQUETAS_TIPO_OBRA: Record<TipoObra, string> = {
  FONTANERIA: "Fontanería",
  CLIMATIZACION: "Climatización",
  AEROTERMIA: "Aerotermia",
  CALDERAS: "Calderas",
  SUELO_RADIANTE: "Suelo radiante",
  SANEAMIENTO: "Saneamiento",
  VENTILACION: "Ventilación",
  REFORMA_INTEGRAL: "Reforma integral",
  INDUSTRIAL: "Instalación industrial",
  LEGALIZACION: "Legalización",
  OTRO: "Otro",
};

export const ETIQUETAS_ESTADO_OBRA: Record<EstadoObra, string> = {
  PRESUPUESTANDO: "Presupuestando",
  ACEPTADA: "Aceptada",
  EN_CURSO: "En curso",
  TERMINADA: "Terminada",
  CERRADA: "Cerrada",
  CANCELADA: "Cancelada",
};

export const ETIQUETAS_ESTADO_PRESUPUESTO: Record<EstadoPresupuesto | "CADUCADO", string> = {
  PENDIENTE_ENVIO: "Pendiente de enviar",
  ENVIADO: "Enviado",
  ACEPTADO: "Aceptado",
  RECHAZADO: "Rechazado",
  CADUCADO: "Caducado",
};

export const ETIQUETAS_TIPO_CADUCIDAD: Record<TipoCaducidad, string> = {
  CARNET_RITE: "Carnet RITE",
  GASES_FLUORADOS: "Certificado de gases fluorados",
  SEGURO_RC: "Seguro de responsabilidad civil",
  SEGURO_VEHICULO: "Seguro del vehículo",
  ITV_VEHICULO: "ITV del vehículo",
  PRESTAMO: "Cuota de préstamo",
  POLIZA: "Renovación de póliza",
  OTRO: "Otro",
};

export const ETIQUETAS_TIPO_INSTALACION: Record<TipoInstalacion, string> = {
  GAS: "Gas",
  CALEFACCION: "Calefacción",
  OTRA: "Otra",
};

export const ETIQUETAS_ESTADO_EXPEDIENTE: Record<EstadoExpediente, string> = {
  ABIERTO: "Abierto",
  PRESENTADO: "Presentado",
  CERRADO: "Cerrado",
};

export const ETIQUETAS_CATEGORIA_GASTO: Record<CategoriaGasto, string> = {
  MATERIAL: "Material",
  SUBCONTRATA: "Subcontrata",
  ALQUILER_MAQUINARIA: "Alquiler de maquinaria",
  DESPLAZAMIENTO: "Desplazamiento",
  OTRO: "Otro",
};

export const ETIQUETAS_TIPO_DOCUMENTO_GASTO: Record<TipoDocumentoGasto, string> = {
  ALBARAN: "Albarán",
  FACTURA: "Factura",
  TICKET: "Ticket",
};

export const ETIQUETAS_ESTADO_OFERTA: Record<EstadoOferta, string> = {
  SOLICITADA: "Solicitada",
  RECIBIDA: "Recibida",
  ELEGIDA: "Elegida",
  DESCARTADA: "Descartada",
};
