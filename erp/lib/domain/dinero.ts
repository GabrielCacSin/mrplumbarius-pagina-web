// Los importes se manejan siempre como enteros en céntimos.

export function eurosACentimos(texto: string): number | null {
  const limpio = texto.trim();
  if (limpio === "") return null;

  let enteros: string;
  let decimales = "";

  if (limpio.includes(",")) {
    const partes = limpio.split(",");
    if (partes.length !== 2) return null;
    if (!/^\d{1,3}(\.\d{3})*$|^\d+$/.test(partes[0])) return null;
    if (!/^\d{1,2}$/.test(partes[1])) return null;
    enteros = partes[0].replace(/\./g, "");
    decimales = partes[1];
  } else if (limpio.includes(".")) {
    if (/^\d{1,3}(\.\d{3})+$/.test(limpio)) {
      enteros = limpio.replace(/\./g, "");
    } else if (/^\d+\.\d{1,2}$/.test(limpio)) {
      [enteros, decimales] = limpio.split(".");
    } else {
      return null;
    }
  } else if (/^\d+$/.test(limpio)) {
    enteros = limpio;
  } else {
    return null;
  }

  return Number(enteros) * 100 + Number(decimales.padEnd(2, "0"));
}

export function formatearEuros(centimos: number): string {
  const signo = centimos < 0 ? "-" : "";
  const absoluto = Math.abs(centimos);
  const euros = Math.floor(absoluto / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const cents = String(absoluto % 100).padStart(2, "0");
  return `${signo}${euros},${cents} €`;
}

// Importe listo para un campo de formulario: coma decimal, sin símbolo ni separador de miles.
export function centimosAInput(centimos: number): string {
  return formatearEuros(centimos).replace(/[\s€.]/g, "");
}

export type Totales = {
  baseCentimos: number;
  ivaCentimos: number;
  totalCentimos: number;
};

export function calcularTotales(baseCentimos: number, ivaPorcentaje: number): Totales {
  const ivaCentimos = Math.round((baseCentimos * ivaPorcentaje) / 100);
  return { baseCentimos, ivaCentimos, totalCentimos: baseCentimos + ivaCentimos };
}
