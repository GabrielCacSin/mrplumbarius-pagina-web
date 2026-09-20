import { ETIQUETAS_ESTADO_PRESUPUESTO } from "@/lib/etiquetas";
import type { EstadoPresupuesto } from "@/lib/enums";
import { Etiqueta, type Tono } from "../_components/etiqueta";

const TONOS: Record<EstadoPresupuesto | "CADUCADO", Tono> = {
  PENDIENTE_ENVIO: "gris",
  ENVIADO: "azul",
  ACEPTADO: "verde",
  RECHAZADO: "rojo",
  CADUCADO: "ambar",
};

export function EtiquetaEstadoPresupuesto({ estado }: { estado: EstadoPresupuesto | "CADUCADO" }) {
  return <Etiqueta tono={TONOS[estado]}>{ETIQUETAS_ESTADO_PRESUPUESTO[estado]}</Etiqueta>;
}
