"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type ItemNav = { href: string; label: string };

export function NavLateral({ items }: { items: ItemNav[] }) {
  const ruta = usePathname();
  const activo = (href: string) => (href === "/dashboard" ? ruta === href : ruta.startsWith(href));

  return (
    <>
      {items.map((item) => (
        <Link
          key={item.href}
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
      ))}
    </>
  );
}
