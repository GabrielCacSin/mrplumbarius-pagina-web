import Link from "next/link";
import { prisma } from "@/lib/db";
import { progreso } from "@/lib/domain/expediente";
import { ESTADOS_EXPEDIENTE } from "@/lib/enums";
import { ETIQUETAS_ESTADO_EXPEDIENTE, ETIQUETAS_TIPO_INSTALACION } from "@/lib/etiquetas";
import { EstadoExpedienteEtiqueta } from "../_components/estados";
import { Categoria, Progreso } from "../_components/etiqueta";
import { BOTON_PRIMARIO, TARJETA, TEXTO_SECUNDARIO, TITULO, TITULO_TARJETA, chipFiltro } from "../_components/estilos";

export default async function LegalizacionesPage(props: PageProps<"/dashboard/legalizaciones">) {
  const parametros = await props.searchParams;
  const estado = ESTADOS_EXPEDIENTE.find((e) => e === parametros.estado);

  const expedientes = await prisma.expediente.findMany({
    where: estado ? { estado } : {},
    orderBy: { createdAt: "desc" },
    take: 200,
    include: {
      documentos: { select: { recibido: true } },
      obra: { select: { id: true, nombre: true, cliente: { select: { nombre: true } } } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={TITULO}>Legalizaciones</h1>
        <Link href="/dashboard/legalizaciones/nuevo" className={BOTON_PRIMARIO}>
          Nuevo expediente
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href="/dashboard/legalizaciones" className={chipFiltro(!estado)}>
          Todos
        </Link>
        {ESTADOS_EXPEDIENTE.map((e) => (
          <Link key={e} href={`/dashboard/legalizaciones?estado=${e}`} className={chipFiltro(estado === e)}>
            {ETIQUETAS_ESTADO_EXPEDIENTE[e]}
          </Link>
        ))}
      </div>

      {expedientes.length === 0 ? (
        <p className={TEXTO_SECUNDARIO}>No hay expedientes en este estado.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {expedientes.map((expediente) => {
            const avance = progreso(expediente.documentos);
            return (
              <li key={expediente.id} className={`${TARJETA} space-y-3`}>
                <div>
                  <Link href={`/dashboard/legalizaciones/${expediente.id}`} className={TITULO_TARJETA}>
                    {expediente.obra.nombre}
                  </Link>
                  <p className={TEXTO_SECUNDARIO}>{expediente.obra.cliente.nombre}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <EstadoExpedienteEtiqueta estado={expediente.estado} />
                  <Categoria>{ETIQUETAS_TIPO_INSTALACION[expediente.tipoInstalacion]}</Categoria>
                  {expediente.esCampana && <Categoria>Campaña</Categoria>}
                </div>
                <Progreso recibidos={avance.recibidos} total={avance.total} />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
