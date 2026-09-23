import { textoDias } from "@/lib/domain/caducidad";
import type { NivelMargen } from "@/lib/domain/margen";
import type { EstadoVencimiento } from "@/lib/domain/pagos";
import type { EstadoExpediente, EstadoObra, EstadoOferta, EstadoPresupuesto } from "@/lib/enums";
import {
  ETIQUETAS_ESTADO_EXPEDIENTE,
  ETIQUETAS_ESTADO_OBRA,
  ETIQUETAS_ESTADO_OFERTA,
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

const TONO_OFERTA: Record<EstadoOferta, TonoEstado> = {
  SOLICITADA: "gris",
  RECIBIDA: "azul",
  ELEGIDA: "verde",
  DESCARTADA: "gris",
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

export function EstadoOfertaEtiqueta({ estado }: { estado: EstadoOferta }) {
  return <Estado tono={TONO_OFERTA[estado]}>{ETIQUETAS_ESTADO_OFERTA[estado]}</Estado>;
}

// Estado de un cobro o de un pago según su vencimiento. Vencido = rojo, próximo = amarillo.
export function EstadoVencimientoEtiqueta({
  estado,
  dias,
  pagadoTexto,
}: {
  estado: EstadoVencimiento;
  dias: number | null;
  pagadoTexto: "Pagado" | "Cobrado";
}) {
  if (estado === "PAGADO") return <Estado tono="verde">{pagadoTexto}</Estado>;
  if (estado === "VENCIDO") return <Alerta nivel="critica">{dias !== null ? textoDias(dias) : "Vencido"}</Alerta>;
  if (estado === "PROXIMO") return <Alerta nivel="atencion">{dias !== null ? textoDias(dias) : "Próximo"}</Alerta>;
  return <Estado tono="gris">{dias !== null ? textoDias(dias) : "Pendiente"}</Estado>;
}

export function MargenEtiqueta({ nivel }: { nivel: NivelMargen }) {
  if (nivel === "perdida") return <Alerta nivel="critica">Pérdida</Alerta>;
  if (nivel === "bajo") return <Alerta nivel="atencion">Margen bajo</Alerta>;
  if (nivel === "correcto") return <Estado tono="verde">Margen correcto</Estado>;
  return <Estado tono="gris">Sin presupuesto aceptado</Estado>;
}
