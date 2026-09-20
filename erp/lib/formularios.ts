// Campos de texto de un formulario, sin los que añade Next ($ACTION...) ni archivos.
export function valoresDe(formData: FormData): Record<string, string> {
  const valores: Record<string, string> = {};
  for (const [clave, valor] of formData.entries()) {
    if (typeof valor === "string" && !clave.startsWith("$ACTION")) valores[clave] = valor;
  }
  return valores;
}
