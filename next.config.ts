import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  outputFileTracingRoot: path.join(__dirname),
  experimental: {
    // Admin image uploads go through server actions (default limit is 1 MB).
    serverActions: { bodySizeLimit: "25mb" },
  },
};

export default nextConfig;
