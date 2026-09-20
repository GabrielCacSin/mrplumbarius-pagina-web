import Link from "next/link";
import { prisma } from "@/lib/db";
import { normalizarTelefono } from "@/lib/domain/duplicados";
import { ETIQUETAS_TIPO_CLIENTE } from "@/lib/etiquetas";
import { BOTON_PRIMARIO, BOTON_SECUNDARIO, INPUT, TARJETA, TITULO } from "../_components/estilos";
import { Categoria } from "../_components/etiqueta";

export default async function ClientesPage(props: PageProps<"/dashboard/clientes">) {
  const parametros = await props.searchParams;
  const q = typeof parametros.q === "string" ? parametros.q.trim() : "";
  const archivados = parametros.archivados === "1";
  const importados = typeof parametros.importados === "string" ? Number(parametros.importados) : 0;

  const telefonoBuscado = normalizarTelefono(q);
  const clientes = await prisma.cliente.findMany({
    where: {
      activo: !archivados,
      ...(q
        ? {
            OR: [
              { nombre: { contains: q } },
              { email: { contains: q } },
              { localidad: { contains: q } },
              ...(telefonoBuscado ? [{ telefono: { contains: telefonoBuscado } }] : []),
            ],
          }
        : {}),
    },
    orderBy: { nombre: "asc" },
    take: 200,
    include: { _count: { select: { obras: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={TITULO}>Clientes</h1>
        <div className="flex gap-2">
          <Link href="/dashboard/clientes/importar" className={BOTON_SECUNDARIO}>
            Importar CSV
          </Link>
          <Link href="/dashboard/clientes/nuevo" className={BOTON_PRIMARIO}>
            Nuevo cliente
          </Link>
        </div>
      </div>

      {importados > 0 && (
        <p className="rounded-md bg-green-50 p-3 text-sm text-green-800">
          {importados === 1 ? "1 cliente importado" : `${importados} clientes importados`}.
        </p>
      )}

      <form method="get" className="flex flex-wrap items-center gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Buscar por nombre, teléfono, email o localidad"
          className={`${INPUT} max-w-md`}
        />
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" name="archivados" value="1" defaultChecked={archivados} />
          Ver archivados
        </label>
        <button type="submit" className={BOTON_SECUNDARIO}>
          Buscar
        </button>
      </form>

      {clientes.length === 0 ? (
        <p className="text-sm text-slate-600">No hay clientes que coincidan.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {clientes.map((cliente) => (
            <li key={cliente.id} className={TARJETA}>
              <Link
                href={`/dashboard/clientes/${cliente.id}`}
                className="text-lg font-semibold text-slate-900 hover:underline"
              >
                {cliente.nombre}
              </Link>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <Categoria>{ETIQUETAS_TIPO_CLIENTE[cliente.tipo]}</Categoria>
                <span className="text-sm text-slate-600">
                  {cliente._count.obras === 1 ? "1 obra" : `${cliente._count.obras} obras`}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-600">
                {[cliente.telefono, cliente.localidad].filter(Boolean).join(" · ") || "Sin datos de contacto"}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
