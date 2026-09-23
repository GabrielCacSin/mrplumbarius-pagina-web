import { prisma } from "@/lib/db";
import { fechaAInput, hoyMadrid } from "@/lib/domain/fechas";
import { TITULO } from "../../_components/estilos";
import { crearOfertaAction } from "../actions";
import { OfertaForm } from "../oferta-form";

export default async function NuevaOfertaPage(props: PageProps<"/dashboard/ofertas/nuevo">) {
  const parametros = await props.searchParams;
  const obraId = typeof parametros.obraId === "string" ? parametros.obraId : "";
  const proveedorId = typeof parametros.proveedorId === "string" ? parametros.proveedorId : "";

  const [obras, proveedores] = await Promise.all([
    prisma.obra.findMany({
      where: { estado: { not: "CANCELADA" } },
      orderBy: { createdAt: "desc" },
      take: 500,
      select: { id: true, nombre: true, cliente: { select: { nombre: true } } },
    }),
    prisma.proveedor.findMany({
      where: { activo: true },
      orderBy: { nombre: "asc" },
      take: 500,
      select: { id: true, nombre: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className={TITULO}>Pedir oferta a un proveedor</h1>
      <OfertaForm
        accion={crearOfertaAction}
        textoBoton="Registrar solicitud"
        obras={obras.map((o) => ({ id: o.id, etiqueta: `${o.nombre} — ${o.cliente.nombre}` }))}
        proveedores={proveedores}
        inicial={{ obraId, proveedorId, fechaSolicitud: fechaAInput(hoyMadrid()) }}
      />
    </div>
  );
}
