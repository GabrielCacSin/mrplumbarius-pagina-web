import Link from "next/link";
import { prisma } from "@/lib/db";
import { normalizarTelefono } from "@/lib/domain/duplicados";
import {
  BOTON_PRIMARIO,
  BOTON_SECUNDARIO,
  INPUT,
  TARJETA,
  TEXTO_SECUNDARIO,
  TITULO,
  TITULO_TARJETA,
} from "../_components/estilos";

export default async function ProveedoresPage(props: PageProps<"/dashboard/proveedores">) {
  const parametros = await props.searchParams;
  const q = typeof parametros.q === "string" ? parametros.q.trim() : "";
  const archivados = parametros.archivados === "1";

  const telefonoBuscado = normalizarTelefono(q);
  const proveedores = await prisma.proveedor.findMany({
    where: {
      activo: !archivados,
      ...(q
        ? {
            OR: [
              { nombre: { contains: q } },
              { email: { contains: q } },
              ...(telefonoBuscado ? [{ telefono: { contains: telefonoBuscado } }] : []),
            ],
          }
        : {}),
    },
    orderBy: { nombre: "asc" },
    take: 200,
    include: { _count: { select: { ofertas: true, gastos: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={TITULO}>Proveedores</h1>
        <Link href="/dashboard/proveedores/nuevo" className={BOTON_PRIMARIO}>
          Nuevo proveedor
        </Link>
      </div>

      <form method="get" className="flex flex-wrap items-center gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Buscar por nombre, teléfono o email"
          className={`${INPUT} max-w-md`}
        />
        <label className="flex items-center gap-2 text-sm text-slate-800">
          <input type="checkbox" name="archivados" value="1" defaultChecked={archivados} />
          Ver archivados
        </label>
        <button type="submit" className={BOTON_SECUNDARIO}>
          Buscar
        </button>
      </form>

      {proveedores.length === 0 ? (
        <p className={TEXTO_SECUNDARIO}>No hay proveedores que coincidan.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {proveedores.map((proveedor) => (
            <li key={proveedor.id} className={TARJETA}>
              <Link href={`/dashboard/proveedores/${proveedor.id}`} className={TITULO_TARJETA}>
                {proveedor.nombre}
              </Link>
              <p className={`mt-1 ${TEXTO_SECUNDARIO}`}>
                {proveedor._count.ofertas === 1 ? "1 oferta" : `${proveedor._count.ofertas} ofertas`} ·{" "}
                {proveedor._count.gastos === 1 ? "1 gasto" : `${proveedor._count.gastos} gastos`}
              </p>
              <p className={`mt-2 ${TEXTO_SECUNDARIO}`}>
                {[proveedor.telefono, proveedor.email].filter(Boolean).join(" · ") || "Sin datos de contacto"}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
