import type { NextConfig } from "next";

// GitHub Pages serves the site from /<repo>/. Set NEXT_PUBLIC_BASE_PATH="" for a root deploy.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/oberois-foods";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  assetPrefix: basePath || undefined,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
