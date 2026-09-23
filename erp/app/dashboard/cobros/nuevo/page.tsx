import { prisma } from "@/lib/db";
import { calcularTotales, formatearEuros } from "@/lib/domain/dinero";
import { TITULO } from "../../_components/estilos";
import { crearCobroAction } from "../actions";
import { CobroForm } from "../cobro-form";

export default async function NuevoCobroPage(props: PageProps<"/dashboard/cobros/nuevo">) {
  const parametros = await props.searchParams;
  const obraId = typeof parametros.obraId === "string" ? parametros.obraId : "";
  const volverA = parametros.volverA === "obra" ? "obra" : "";

  const [obras, presupuestos] = await Promise.all([
    prisma.obra.findMany({
      where: { estado: { not: "CANCELADA" } },
      orderBy: { createdAt: "desc" },
      take: 500,
      select: { id: true, nombre: true, cliente: { select: { nombre: true } } },
    }),
    prisma.presupuesto.findMany({
      where: { estado: "ACEPTADO", obra: { estado: { not: "CANCELADA" } } },
      orderBy: { createdAt: "desc" },
      take: 500,
      select: { id: true, referencia: true, baseCentimos: true, ivaPorcentaje: true, obra: { select: { nombre: true } } },
    }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className={TITULO}>Nuevo cobro</h1>
      <CobroForm
        accion={crearCobroAction}
        textoBoton="Crear cobro"
        obras={obras.map((o) => ({ id: o.id, etiqueta: `${o.nombre} — ${o.cliente.nombre}` }))}
        presupuestos={presupuestos.map((p) => ({
          id: p.id,
          etiqueta: `${p.obra.nombre} — ${p.referencia ?? "Sin referencia"} (${formatearEuros(
            calcularTotales(p.baseCentimos, p.ivaPorcentaje).totalCentimos,
          )})`,
        }))}
        inicial={{ obraId, volverA }}
      />
    </div>
  );
}
