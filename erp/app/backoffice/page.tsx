import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { Estado } from "@/app/dashboard/_components/etiqueta";
import { BOTON_PRIMARIO, BOTON_SECUNDARIO, INPUT, SUBTITULO, TITULO } from "@/app/dashboard/_components/estilos";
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
      <h1 className={TITULO}>Backoffice</h1>

      <section>
        <h2 className={`${SUBTITULO} mb-3`}>Usuarios admin</h2>
        <ul className="divide-y divide-slate-200 rounded-lg border border-slate-300 bg-white shadow-sm">
          {admins.map((admin) => (
            <li key={admin.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="text-lg font-semibold text-slate-900">{admin.nombre}</p>
                <p className="text-base text-slate-700">{admin.email}</p>
                <div className="mt-1">
                  <Estado tono={admin.activo ? "verde" : "gris"}>{admin.activo ? "Activo" : "Desactivado"}</Estado>
                </div>
              </div>
              <div className="flex gap-2">
                <form action={resetPasswordAction}>
                  <input type="hidden" name="userId" value={admin.id} />
                  <button
                    type="submit"
                    className={BOTON_SECUNDARIO}
                  >
                    Resetear contraseña
                  </button>
                </form>
                <form action={toggleActiveAction}>
                  <input type="hidden" name="userId" value={admin.id} />
                  <button
                    type="submit"
                    className={BOTON_SECUNDARIO}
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
        <h2 className={`${SUBTITULO} mb-3`}>Crear nuevo admin</h2>
        <form action={createAdminAction} className="max-w-sm space-y-3">
          <input
            name="nombre"
            placeholder="Nombre"
            required
            className={INPUT}
          />
          <input
            name="email"
            type="email"
            placeholder="Email"
            required
            className={INPUT}
          />
          <input
            name="password"
            type="password"
            placeholder="Contraseña temporal"
            required
            minLength={8}
            className={INPUT}
          />
          <button
            type="submit"
            className={BOTON_PRIMARIO}
          >
            Crear admin
          </button>
        </form>
      </section>
    </div>
  );
}
