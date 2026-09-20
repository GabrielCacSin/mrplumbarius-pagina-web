export function normalizarTelefono(t: string | null | undefined): string | null {
  if (!t) return null;
  const digitos = t.replace(/\D/g, "");
  if (digitos === "") return null;
  if (digitos.startsWith("0034") && digitos.length === 13) return digitos.slice(4);
  if (digitos.startsWith("34") && digitos.length === 11) return digitos.slice(2);
  return digitos;
}

export function normalizarEmail(e: string | null | undefined): string | null {
  const limpio = e?.trim().toLowerCase();
  return limpio ? limpio : null;
}

export function normalizarNombre(n: string): string {
  return n
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export type ClienteComparable = {
  id?: string;
  nombre: string;
  telefono: string | null;
  email: string | null;
};

export type Motivo = "telefono" | "email" | "nombre";

export type Coincidencia = { existente: ClienteComparable; motivos: Motivo[] };

export function buscarDuplicados(
  candidato: ClienteComparable,
  existentes: ClienteComparable[],
): Coincidencia[] {
  const telefono = normalizarTelefono(candidato.telefono);
  const email = normalizarEmail(candidato.email);
  const nombre = normalizarNombre(candidato.nombre);

  const coincidencias: Coincidencia[] = [];
  for (const existente of existentes) {
    if (candidato.id && existente.id === candidato.id) continue;

    const motivos: Motivo[] = [];
    if (telefono && telefono === normalizarTelefono(existente.telefono)) motivos.push("telefono");
    if (email && email === normalizarEmail(existente.email)) motivos.push("email");
    if (nombre && nombre === normalizarNombre(existente.nombre)) motivos.push("nombre");

    if (motivos.length > 0) coincidencias.push({ existente, motivos });
  }
  return coincidencias;
}
