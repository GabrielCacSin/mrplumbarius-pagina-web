import type { EstadoExpediente, EstadoObra, EstadoPresupuesto } from "@/lib/enums";
import {
  ETIQUETAS_ESTADO_EXPEDIENTE,
  ETIQUETAS_ESTADO_OBRA,
  ETIQUETAS_ESTADO_PRESUPUESTO,
} from "@/lib/etiquetas";
import { Alerta, Estado, type TonoEstado } from "./etiqueta";

// Un color distinto por estado dentro de cada tipo de elemento.
const TONO_OBRA: Record<EstadoObra, TonoEstado> = {
  PRESUPUESTANDO: "violeta",
  ACEPTADA: "celeste",
  EN_CURSO: "azul",
  TERMINADA: "turquesa",
  CERRADA: "verde",
  CANCELADA: "gris",
};

const TONO_PRESUPUESTO: Record<EstadoPresupuesto, TonoEstado> = {
  PENDIENTE_ENVIO: "gris",
  ENVIADO: "azul",
  ACEPTADO: "verde",
  RECHAZADO: "rojo",
};

const TONO_EXPEDIENTE: Record<EstadoExpediente, TonoEstado> = {
  ABIERTO: "azul",
  PRESENTADO: "violeta",
  CERRADO: "verde",
};

export function EstadoObraEtiqueta({ estado }: { estado: EstadoObra }) {
  return <Estado tono={TONO_OBRA[estado]}>{ETIQUETAS_ESTADO_OBRA[estado]}</Estado>;
}

export function EstadoPresupuestoEtiqueta({ estado }: { estado: EstadoPresupuesto | "CADUCADO" }) {
  if (estado === "CADUCADO") {
    return <Alerta nivel="critica">{ETIQUETAS_ESTADO_PRESUPUESTO.CADUCADO}</Alerta>;
  }
  return <Estado tono={TONO_PRESUPUESTO[estado]}>{ETIQUETAS_ESTADO_PRESUPUESTO[estado]}</Estado>;
}

export function EstadoExpedienteEtiqueta({ estado }: { estado: EstadoExpediente }) {
  return <Estado tono={TONO_EXPEDIENTE[estado]}>{ETIQUETAS_ESTADO_EXPEDIENTE[estado]}</Estado>;
}
