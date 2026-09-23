import { describe, expect, it } from "vitest";
import { erroresPorCampo } from "./comunes";
import { esquemaProveedor } from "./proveedor";

describe("esquemaProveedor", () => {
  it("acepta solo el nombre y deja lo demás sin definir", () => {
    const r = esquemaProveedor.safeParse({ nombre: "  Suministros Norte ", telefono: "", email: "", notas: "" });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.nombre).toBe("Suministros Norte");
      expect(r.data.telefono).toBeUndefined();
      expect(r.data.email).toBeUndefined();
    }
  });

  it("exige nombre", () => {
    const r = esquemaProveedor.safeParse({ nombre: "  " });
    expect(r.success).toBe(false);
    if (!r.success) expect(erroresPorCampo(r.error).nombre).toBeDefined();
  });

  it("rechaza un email mal formado", () => {
    const r = esquemaProveedor.safeParse({ nombre: "Suministros", email: "no-es-email" });
    expect(r.success).toBe(false);
    if (!r.success) expect(erroresPorCampo(r.error).email).toBeDefined();
  });
});
