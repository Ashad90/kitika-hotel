import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/actualites", destination: "/blog", permanent: true },
      { source: "/actualites/:slug", destination: "/blog/:slug", permanent: true },
    ];
  },
  images: {
    unoptimized: true,
  },
  // En dev, désactive le cache disque Webpack : limite les MODULE_NOT_FOUND (chunks 449.js, etc.)
  // sur Windows / dossiers synchronisés (OneDrive). Un peu plus lent au premier build dev.
  webpack: (config, { dev }) => {
    if (dev) {
      // Cache en mémoire = plus fluide que cache désactivé, et évite les soucis FS (OneDrive).
      config.cache = { type: "memory" };
    }
    return config;
  },
};

export default nextConfig;
