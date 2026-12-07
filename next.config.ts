import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: false,
  allowedDevOrigins: ['192.168.1.29'],
  devIndicators: false,
};

export default nextConfig;
