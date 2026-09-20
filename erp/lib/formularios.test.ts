import { describe, expect, it } from "vitest";
import { valoresDe } from "./formularios";

describe("valoresDe", () => {
  it("devuelve los campos de texto del formulario", () => {
    const formData = new FormData();
    formData.append("nombre", "Ana");
    formData.append("email", "ana@x.es");
    expect(valoresDe(formData)).toEqual({ nombre: "Ana", email: "ana@x.es" });
  });

  it("ignora los campos internos de Next ($ACTION...) y los archivos", () => {
    const formData = new FormData();
    formData.append("$ACTION_ID_abc", "1");
    formData.append("archivo", new File(["x"], "x.csv"));
    formData.append("nombre", "Ana");
    expect(valoresDe(formData)).toEqual({ nombre: "Ana" });
  });
});
