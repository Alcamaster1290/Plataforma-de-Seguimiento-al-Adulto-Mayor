import type { NextConfig } from "next";

/**
 * Cuando EXPORT_MODE=static activamos el build est\u00e1tico para GitHub Pages:
 *  - `output: "export"` genera la carpeta `out/`
 *  - `basePath` hace que los assets respeten la ruta del repo
 *  - `images.unoptimized` es requerido para export est\u00e1tico
 *  - `trailingSlash` evita 404 con las rutas tipo carpeta de GH Pages
 *
 * Sin la flag, el build normal (Vercel / dev) queda intacto.
 */
const isStaticExport = process.env.EXPORT_MODE === "static";
const repoBasePath =
  process.env.GITHUB_PAGES_BASE_PATH ?? "/Plataforma-de-Seguimiento-al-Adulto-Mayor";

const nextConfig: NextConfig = isStaticExport
  ? {
      output: "export",
      basePath: repoBasePath,
      assetPrefix: repoBasePath,
      trailingSlash: true,
      images: { unoptimized: true },
    }
  : {};

export default nextConfig;
