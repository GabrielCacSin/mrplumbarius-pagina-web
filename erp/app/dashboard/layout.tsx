import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { NavLateral, type ItemNav } from "./_components/nav-lateral";
import { logoutAction } from "./actions";

const NAV_ITEMS: ItemNav[] = [
  { href: "/dashboard", label: "Inicio" },
  { href: "/dashboard/clientes", label: "Clientes" },
  { href: "/dashboard/obras", label: "Obras" },
  { href: "/dashboard/presupuestos", label: "Presupuestos" },
  { href: "/dashboard/legalizaciones", label: "Legalizaciones" },
  { href: "/dashboard/caducidades", label: "Caducidades" },
  { href: "/dashboard/proveedores", label: "Proveedores", seccion: "Compras" },
  { href: "/dashboard/ofertas", label: "Ofertas" },
  { href: "/dashboard/gastos", label: "Gastos" },
  { href: "/dashboard/cobros", label: "Cobros y pagos", seccion: "Dinero" },
];

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="w-full shrink-0 bg-[#0a192f] p-4 text-white md:w-64">
        <p className="text-lg font-bold">MR Plumbarius</p>
        <p className="mb-4 text-sm text-slate-300 md:mb-6">
          Sesión: <span className="font-semibold text-white">{user.role}</span>
        </p>
        <nav aria-label="Navegación principal" className="flex flex-wrap gap-1 md:block md:space-y-1">
          <NavLateral items={NAV_ITEMS} />
          <p className="px-3 py-2 text-sm text-slate-400">Facturas: próximamente (solo lectura desde Billin)</p>
          {user.role === "superadmin" && <NavLateral items={[{ href: "/backoffice", label: "Backoffice" }]} />}
        </nav>
        <form action={logoutAction} className="mt-4 md:mt-6">
          <button
            type="submit"
            className="w-full rounded-md border border-slate-400 px-3 py-2 text-base font-medium text-white hover:bg-white/10"
          >
            Cerrar sesión
          </button>
        </form>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}
