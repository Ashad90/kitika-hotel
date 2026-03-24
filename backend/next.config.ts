import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* pdfkit charge les métriques Helvetica (.afm) depuis node_modules ; le bundler cassait les chemins. */
  serverExternalPackages: ["pdfkit"],
  images: {
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com", pathname: "/**" }],
  },
  // En dev, désactive le cache disque Webpack : sur Windows / OneDrive,
  // ça évite des incohérences de manifest RSC (Next Devtools / segment explorer).
  webpack: (config, { dev }) => {
    if (dev) {
      // Cache en mémoire = plus fluide que cache désactivé, et évite les soucis FS (OneDrive).
      config.cache = { type: "memory" };
    }
    return config;
  },
};

export default nextConfig;
