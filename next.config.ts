
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "media.kronan.is",
        pathname: "/products/**",
      },
    ],
  },
};

export default nextConfig;
