"use client";

import Link from "next/link";
import { Fragment } from "react";
import { usePathname } from "next/navigation";

export type ItemNav = { href: string; label: string; seccion?: string };

export function NavLateral({ items }: { items: ItemNav[] }) {
  const ruta = usePathname();
  const activo = (href: string) => (href === "/dashboard" ? ruta === href : ruta.startsWith(href));

  return (
    <>
      {items.map((item) => (
        <Fragment key={item.href}>
          {item.seccion && (
            <p className="basis-full px-3 pb-1 pt-4 text-xs font-semibold uppercase tracking-wide text-slate-400 md:basis-auto">{item.seccion}</p>
          )}
          <Link
            href={item.href}
            aria-current={activo(item.href) ? "page" : undefined}
            className={`block rounded-md px-3 py-2 text-base font-medium ${
              activo(item.href)
                ? "bg-blue-600 text-white"
                : "text-slate-200 hover:bg-white/10 hover:text-white"
            }`}
          >
            {item.label}
          </Link>
        </Fragment>
      ))}
    </>
  );
}
