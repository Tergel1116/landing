import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
      {
        protocol: "https",
        hostname: "nam.mn",
      },
      {
        protocol: "https",
        hostname: "www.nam.mn",
      },
    ],
    dangerouslyAllowSVG: true,
  },
};

export default nextConfig;
