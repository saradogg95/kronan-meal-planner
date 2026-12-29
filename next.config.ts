
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "media.kronan.is",
        pathname: "/products/**",
      },
      {
        protocol: "https",
        hostname: "media.kronan.is",
        pathname: "/recipe_image/**",
      },
    ],
  },
};

export default nextConfig;
