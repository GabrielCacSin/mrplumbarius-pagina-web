import { describe, expect, it } from "vitest";
import { erroresPorCampo } from "./comunes";
import { esquemaGasto } from "./gasto";

const valido = {
  obraId: "obra1",
  proveedorId: "",
  concepto: "Caldera de condensación",
  categoria: "MATERIAL",
  tipoDocumento: "ALBARAN",
  referenciaDocumento: "",
  fecha: "2026-09-23",
  base: "1.234,56",
  ivaPorcentaje: "21",
  vencimientoPago: "",
  fechaPago: "",
  notas: "",
};

function errores(datos: Record<string, string>) {
  const r = esquemaGasto.safeParse(datos);
  return r.success ? null : erroresPorCampo(r.error);
}

describe("esquemaGasto", () => {
  it("acepta un gasto correcto y convierte importe y fechas", () => {
    const r = esquemaGasto.safeParse(valido);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.base).toBe(123456);
      expect(r.data.ivaPorcentaje).toBe(21);
      expect(r.data.fecha).toEqual(new Date(Date.UTC(2026, 8, 23)));
      expect(r.data.proveedorId).toBeUndefined();
      expect(r.data.referenciaDocumento).toBeUndefined();
      expect(r.data.vencimientoPago).toBeUndefined();
      expect(r.data.fechaPago).toBeUndefined();
    }
  });

  it("admite importe cero", () => {
    expect(esquemaGasto.safeParse({ ...valido, base: "0" }).success).toBe(true);
  });

  it("rechaza importe no numérico", () => {
    expect(errores({ ...valido, base: "abc" })?.base).toBeDefined();
  });

  it.each(["0", "4", "10", "21"])("acepta el IVA del %s %%", (iva) => {
    expect(esquemaGasto.safeParse({ ...valido, ivaPorcentaje: iva }).success).toBe(true);
  });

  it("rechaza un IVA que no existe", () => {
    expect(errores({ ...valido, ivaPorcentaje: "7" })?.ivaPorcentaje).toEqual(["El IVA debe ser 0 %, 4 %, 10 % o 21 %."]);
  });

  it("exige obra y concepto", () => {
    expect(errores({ ...valido, obraId: "" })?.obraId).toBeDefined();
    expect(errores({ ...valido, concepto: " " })?.concepto).toBeDefined();
  });

  it("rechaza categoría o tipo de documento fuera de la lista", () => {
    expect(errores({ ...valido, categoria: "COCHE" })?.categoria).toBeDefined();
    expect(errores({ ...valido, tipoDocumento: "RECIBO" })?.tipoDocumento).toBeDefined();
  });

  it("rechaza fechas que no existen", () => {
    expect(errores({ ...valido, fecha: "2026-13-40" })?.fecha).toBeDefined();
    expect(errores({ ...valido, fechaPago: "2026-02-30" })?.fechaPago).toBeDefined();
  });

  it("conserva proveedor, referencia y fechas opcionales cuando llegan", () => {
    const r = esquemaGasto.safeParse({
      ...valido,
      proveedorId: "prov1",
      referenciaDocumento: "ALB-77",
      vencimientoPago: "2026-10-30",
      fechaPago: "2026-10-01",
    });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.proveedorId).toBe("prov1");
      expect(r.data.referenciaDocumento).toBe("ALB-77");
      expect(r.data.vencimientoPago).toEqual(new Date(Date.UTC(2026, 9, 30)));
      expect(r.data.fechaPago).toEqual(new Date(Date.UTC(2026, 9, 1)));
    }
  });
});
