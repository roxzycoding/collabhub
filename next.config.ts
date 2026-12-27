import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cacheComponents is off because the Cloudflare adapter (OpenNext) does not fully support it yet.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
