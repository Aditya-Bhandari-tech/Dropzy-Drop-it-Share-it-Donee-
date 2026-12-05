import type { NextConfig } from "next";
import path from "path";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL ||
  process.env.SERVER_URL ||
  "https://dropzy-ecid.onrender.com";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  turbopack: {
    root: path.resolve(__dirname),
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${SERVER_URL}/api/:path*`,
      },
      {
        source: "/s/:slug",
        destination: `${SERVER_URL}/s/:slug`,
      },
    ];
  },
};

export default nextConfig;
