import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  trailingSlash: true,
  async redirects() {
    return [
      {
        source: "/zh/家居垃圾/",
        destination: "/zh/家居垃圾處理/",
        permanent: true,
      },
      {
        source: "/zh/家居垃圾",
        destination: "/zh/家居垃圾處理/",
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "speedy-move.com",
        pathname: "/wp-content/uploads/**",
      },
    ],
  },
};

export default nextConfig;
