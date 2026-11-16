import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  sassOptions: {
    // Lets every module write `@use "styles" as *;`
    loadPaths: [path.join(process.cwd(), "src")],
  },
};

export default nextConfig;
