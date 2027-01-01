import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Les pochettes sont déjà servies à la bonne taille par le CDN Deezer.
    unoptimized: true,
  },
};

export default nextConfig;
