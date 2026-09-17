import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { createAdminAction, resetPasswordAction, toggleActiveAction } from "./actions";

export default async function BackofficePage() {
  const currentUser = await getCurrentUser();

  if (currentUser?.role !== "superadmin") {
    redirect("/dashboard");
  }

  const admins = await prisma.user.findMany({
    where: { role: "admin" },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold text-slate-900">Backoffice</h1>

      <section>
        <h2 className="mb-2 text-lg font-medium text-slate-900">Usuarios admin</h2>
        <ul className="divide-y divide-slate-200 rounded-md border border-slate-200 bg-white">
          {admins.map((admin) => (
            <li key={admin.id} className="flex items-center justify-between p-4">
              <div>
                <p className="font-medium text-slate-900">{admin.nombre}</p>
                <p className="text-sm text-slate-500">{admin.email}</p>
                <p className="text-xs text-slate-400">
                  {admin.activo ? "Activo" : "Desactivado"}
                </p>
              </div>
              <div className="flex gap-2">
                <form action={resetPasswordAction}>
                  <input type="hidden" name="userId" value={admin.id} />
                  <button
                    type="submit"
                    className="rounded-md border border-slate-300 px-3 py-1 text-sm text-slate-700 hover:bg-slate-100"
                  >
                    Resetear contraseña
                  </button>
                </form>
                <form action={toggleActiveAction}>
                  <input type="hidden" name="userId" value={admin.id} />
                  <button
                    type="submit"
                    className="rounded-md border border-slate-300 px-3 py-1 text-sm text-slate-700 hover:bg-slate-100"
                  >
                    {admin.activo ? "Desactivar" : "Activar"}
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-medium text-slate-900">Crear nuevo admin</h2>
        <form action={createAdminAction} className="max-w-sm space-y-3">
          <input
            name="nombre"
            placeholder="Nombre"
            required
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            name="email"
            type="email"
            placeholder="Email"
            required
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            name="password"
            type="password"
            placeholder="Contraseña temporal"
            required
            minLength={8}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white"
          >
            Crear admin
          </button>
        </form>
      </section>
    </div>
  );
}
