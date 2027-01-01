import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Bundled, because GoDaddy Node.js hosting cannot load the Prisma client from node_modules at run time
  transpilePackages: ["@prisma/client", "@prisma/client-runtime-utils", "@prisma/adapter-mariadb", "mariadb"],
  images: {
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
    qualities: [70, 80],
  },
  experimental: {
    serverActions: { bodySizeLimit: "2mb" },
  },
  async redirects() {
    return [
      { source: "/events", destination: "/", permanent: true },
      { source: "/work/:path*", destination: "/portfolio/:path*", permanent: true }, // the portfolio's old address
      { source: "/clients", destination: "/#clients", permanent: false }, // the logos now sit on the home page
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/film/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    ];
  },
};

export default nextConfig;
