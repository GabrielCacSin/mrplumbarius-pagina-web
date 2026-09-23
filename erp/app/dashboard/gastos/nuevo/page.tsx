import { prisma } from "@/lib/db";
import { fechaAInput, hoyMadrid } from "@/lib/domain/fechas";
import { TITULO } from "../../_components/estilos";
import { crearGastoAction } from "../actions";
import { GastoForm } from "../gasto-form";

export default async function NuevoGastoPage(props: PageProps<"/dashboard/gastos/nuevo">) {
  const parametros = await props.searchParams;
  const obraId = typeof parametros.obraId === "string" ? parametros.obraId : "";
  const volverA = parametros.volverA === "obra" ? "obra" : "";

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
      <h1 className={TITULO}>Nuevo gasto</h1>
      <GastoForm
        accion={crearGastoAction}
        textoBoton="Crear gasto"
        obras={obras.map((o) => ({ id: o.id, etiqueta: `${o.nombre} — ${o.cliente.nombre}` }))}
        proveedores={proveedores}
        inicial={{ obraId, volverA, fecha: fechaAInput(hoyMadrid()), ivaPorcentaje: "21", categoria: "MATERIAL" }}
      />
    </div>
  );
}
