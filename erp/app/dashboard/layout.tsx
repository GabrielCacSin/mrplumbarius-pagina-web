import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { logoutAction } from "./actions";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Inicio" },
  { href: "/dashboard/clientes", label: "Clientes" },
  { href: "/dashboard/obras", label: "Obras" },
  { href: "/dashboard/presupuestos", label: "Presupuestos" },
  { href: "/dashboard/legalizaciones", label: "Legalizaciones" },
  { href: "/dashboard/caducidades", label: "Caducidades" },
];

const ENLACE_NAV = "block rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-100";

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
      <aside className="w-full shrink-0 border-b border-slate-200 bg-white p-4 md:w-64 md:border-b-0 md:border-r">
        <p className="mb-4 text-sm text-slate-500 md:mb-6">
          Conectado como <span className="font-medium text-slate-900">{user.role}</span>
        </p>
        <nav className="flex flex-wrap gap-1 md:block md:space-y-1">
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} className={ENLACE_NAV}>
              {item.label}
            </Link>
          ))}
          <p className="px-3 py-2 text-xs text-slate-400">
            Facturas: próximamente (solo lectura desde Billin)
          </p>
          {user.role === "superadmin" && (
            <Link href="/backoffice" className={ENLACE_NAV}>
              Backoffice
            </Link>
          )}
        </nav>
        <form action={logoutAction} className="mt-4 md:mt-6">
          <button
            type="submit"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
          >
            Cerrar sesión
          </button>
        </form>
      </aside>
      <main className="flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}
