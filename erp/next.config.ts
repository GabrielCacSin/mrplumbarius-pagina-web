import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // La importación CSV sube un fichero de hasta 2 MB y reenvía sus filas al confirmar;
    // el límite por defecto de las Server Actions es 1 MB.
    serverActions: { bodySizeLimit: "5mb" },
  },
};

export default nextConfig;
