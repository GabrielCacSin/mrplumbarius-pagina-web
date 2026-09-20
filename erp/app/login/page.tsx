"use client";

import Image from "next/image";
import { useActionState } from "react";
import { BOTON_PRIMARIO, INPUT } from "@/app/dashboard/_components/estilos";
import { loginAction, type LoginState } from "./actions";

const initialState: LoginState = {};

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <form
        action={formAction}
        className="relative w-full max-w-sm space-y-5 rounded-lg border border-slate-300 bg-white p-8 pt-14 shadow-md"
      >
        <Image
          src="/logo-mr.png"
          alt="MR Plumbarius"
          width={96}
          height={96}
          unoptimized
          priority
          className="absolute -top-12 left-1/2 h-24 w-24 -translate-x-1/2 rounded-2xl border-4 border-white shadow-md"
        />
        <h1 className="text-center text-2xl font-bold text-slate-900">Acceso empleados</h1>

        <div className="space-y-1">
          <label htmlFor="email" className="text-sm font-medium text-slate-800">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className={INPUT}
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="password" className="text-sm font-medium text-slate-800">
            Contraseña
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            className={INPUT}
          />
        </div>

        {state.error && <p className="text-sm text-red-600">{state.error}</p>}

        <button
          type="submit"
          disabled={pending}
          className={`${BOTON_PRIMARIO} w-full`}
        >
          {pending ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </main>
  );
}
