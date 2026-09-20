import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { ETIQUETAS_DOCUMENTO, documentosRequeridos, progreso, type TipoDocumento } from "@/lib/domain/expediente";
import { formatearFecha } from "@/lib/domain/fechas";
import { ETIQUETAS_TIPO_INSTALACION } from "@/lib/etiquetas";
import { EstadoExpedienteEtiqueta } from "../../_components/estados";
import { Categoria, Progreso } from "../../_components/etiqueta";
import {
  BOTON_PRIMARIO,
  BOTON_SECUNDARIO,
  SUBTITULO,
  TARJETA,
  TEXTO_SECUNDARIO,
  TITULO,
} from "../../_components/estilos";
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
        <p className="text-base text-slate-700">
          <Link href={`/dashboard/obras/${expediente.obra.id}`} className="font-medium hover:underline">
            Ver obra
          </Link>{" "}
          ·{" "}
          <Link href={`/dashboard/clientes/${expediente.obra.cliente.id}`} className="hover:underline">
            {expediente.obra.cliente.nombre}
          </Link>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <EstadoExpedienteEtiqueta estado={expediente.estado} />
          <Categoria>{ETIQUETAS_TIPO_INSTALACION[expediente.tipoInstalacion]}</Categoria>
          {expediente.esCampana && <Categoria>Campaña</Categoria>}
        </div>
      </div>

      <section className="space-y-3" aria-label="Documentación">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className={SUBTITULO}>Documentación</h2>
          <Progreso recibidos={avance.recibidos} total={avance.total} />
        </div>
        <ul className="space-y-2">
          {documentos.map((documento) => {
            const recibido = documento.recibido;
            return (
              <li
                key={documento.id}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border-2 p-4 ${
                  recibido ? "border-green-300 bg-green-50" : "border-slate-300 bg-white shadow-sm"
                }`}
              >
                <div className="flex items-center gap-3">
                  {recibido ? (
                    <span
                      aria-hidden="true"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-700 text-white"
                    >
                      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor">
                        <path d="M7.7 13.6 4.4 10.3l-1.4 1.4 4.7 4.7L17 7.1l-1.4-1.4-7.9 7.9Z" />
                      </svg>
                    </span>
                  ) : (
                    <span aria-hidden="true" className="h-7 w-7 shrink-0 rounded-full border-2 border-slate-400 bg-white" />
                  )}
                  <div>
                    <p className="text-base font-semibold text-slate-900">
                      {ETIQUETAS_DOCUMENTO[documento.tipo as TipoDocumento]}
                    </p>
                    {recibido && documento.fechaRecepcion ? (
                      <p className="text-sm font-medium text-green-800">
                        Recibido el {formatearFecha(documento.fechaRecepcion)}
                      </p>
                    ) : (
                      <p className={TEXTO_SECUNDARIO}>Pendiente</p>
                    )}
                  </div>
                </div>
                <form action={alternarDocumentoAction.bind(null, documento.id)}>
                  <button type="submit" className={recibido ? BOTON_SECUNDARIO : BOTON_PRIMARIO}>
                    {recibido ? "Marcar pendiente" : "Marcar recibido"}
                  </button>
                </form>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className={SUBTITULO}>Datos del expediente</h2>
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
