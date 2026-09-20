import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { ETIQUETAS_DOCUMENTO, documentosRequeridos, progreso, type TipoDocumento } from "@/lib/domain/expediente";
import { formatearFecha } from "@/lib/domain/fechas";
import { ETIQUETAS_ESTADO_EXPEDIENTE, ETIQUETAS_TIPO_INSTALACION } from "@/lib/etiquetas";
import { BOTON_PRIMARIO, BOTON_SECUNDARIO, TARJETA, TITULO } from "../../_components/estilos";
import { Etiqueta } from "../../_components/etiqueta";
import { alternarDocumentoAction, actualizarExpedienteAction } from "../actions";
import { ExpedienteForm } from "../expediente-form";

export default async function ExpedienteFichaPage(props: PageProps<"/dashboard/legalizaciones/[id]">) {
  const { id } = await props.params;
  const expediente = await prisma.expediente.findUnique({
    where: { id },
    include: {
      documentos: true,
      obra: { select: { id: true, nombre: true, cliente: { select: { id: true, nombre: true } } } },
    },
  });
  if (!expediente) notFound();

  const orden = documentosRequeridos(true);
  const documentos = [...expediente.documentos].sort(
    (a, b) => orden.indexOf(a.tipo as TipoDocumento) - orden.indexOf(b.tipo as TipoDocumento),
  );
  const avance = progreso(documentos);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className={TITULO}>Legalización: {expediente.obra.nombre}</h1>
        <p className="text-sm text-slate-600">
          <Link href={`/dashboard/obras/${expediente.obra.id}`} className="font-medium hover:underline">
            Ver obra
          </Link>{" "}
          ·{" "}
          <Link href={`/dashboard/clientes/${expediente.obra.cliente.id}`} className="hover:underline">
            {expediente.obra.cliente.nombre}
          </Link>
        </p>
        <div className="flex flex-wrap gap-2">
          <Etiqueta>{ETIQUETAS_TIPO_INSTALACION[expediente.tipoInstalacion]}</Etiqueta>
          <Etiqueta tono="azul">{ETIQUETAS_ESTADO_EXPEDIENTE[expediente.estado]}</Etiqueta>
          {expediente.esCampana && <Etiqueta tono="ambar">Campaña</Etiqueta>}
        </div>
      </div>

      <section className="space-y-3" aria-label="Documentación">
        <h2 className="text-lg font-medium text-slate-900">
          Documentación <span className="text-sm font-normal text-slate-500">{avance.recibidos}/{avance.total}</span>
        </h2>
        <ul className="space-y-2">
          {documentos.map((documento) => (
            <li key={documento.id} className={`${TARJETA} flex flex-wrap items-center justify-between gap-2`}>
              <div>
                <p className="text-sm font-medium text-slate-900">
                  {ETIQUETAS_DOCUMENTO[documento.tipo as TipoDocumento]}
                </p>
                <p className="text-xs text-slate-500">
                  {documento.recibido && documento.fechaRecepcion
                    ? `Recibido el ${formatearFecha(documento.fechaRecepcion)}`
                    : "Pendiente"}
                </p>
              </div>
              <form action={alternarDocumentoAction.bind(null, documento.id)}>
                <button type="submit" className={documento.recibido ? BOTON_SECUNDARIO : BOTON_PRIMARIO}>
                  {documento.recibido ? "Marcar pendiente" : "Marcar recibido"}
                </button>
              </form>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-medium text-slate-900">Datos del expediente</h2>
        <ExpedienteForm
          modo="editar"
          accion={actualizarExpedienteAction.bind(null, id)}
          textoBoton="Guardar datos"
          inicial={{
            tipoInstalacion: expediente.tipoInstalacion,
            estado: expediente.estado,
            asociacion: expediente.asociacion ?? "",
            notas: expediente.notas ?? "",
          }}
        />
      </section>
    </div>
  );
}
