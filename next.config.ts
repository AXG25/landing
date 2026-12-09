import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: false,
  allowedDevOrigins: ['192.168.1.29'],
  devIndicators: false,
  // the QR on the counter cards points at /tarjeta, so where it lands can change without reprinting them;
  // the page counts the scan from ?desde=tarjeta, so a destination off this site stops that count
  async redirects() {
    return [{ source: "/tarjeta", destination: "/?desde=tarjeta", permanent: false }];
  },
};

export default nextConfig;
