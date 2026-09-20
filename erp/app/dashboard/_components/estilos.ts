const ANILLO = "focus:outline-none focus:ring-2 focus:ring-blue-300";

export const INPUT =
  "w-full rounded-md border border-slate-400 bg-white px-3 py-2.5 text-base text-slate-900 placeholder:text-slate-500 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200";
export const BOTON_PRIMARIO = `inline-flex items-center justify-center rounded-md bg-blue-700 px-4 py-2.5 text-base font-semibold text-white shadow-sm hover:bg-blue-800 disabled:opacity-50 ${ANILLO}`;
export const BOTON_SECUNDARIO = `inline-flex items-center justify-center rounded-md border border-slate-400 bg-white px-4 py-2.5 text-base font-medium text-slate-800 shadow-sm hover:bg-slate-50 disabled:opacity-50 ${ANILLO}`;
export const ENLACE = "font-medium text-blue-800 underline-offset-2 hover:underline";
export const TARJETA = "rounded-lg border border-slate-300 bg-white p-5 shadow-sm";
export const TITULO = "text-3xl font-bold text-slate-900";
export const SUBTITULO = "text-xl font-semibold text-slate-900";
export const TITULO_TARJETA = "text-lg font-semibold text-slate-900 hover:underline";
export const TEXTO_SECUNDARIO = "text-sm text-slate-600";

export function chipFiltro(activo: boolean): string {
  return `rounded-full border px-4 py-1.5 text-sm font-medium ${
    activo
      ? "border-blue-700 bg-blue-700 text-white"
      : "border-slate-400 bg-white text-slate-800 hover:bg-slate-50"
  }`;
}
