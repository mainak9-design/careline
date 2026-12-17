import type { NextConfig } from "next";

// Careline reads the signed-in user's cookies on almost every page,
// so it uses the classic dynamic rendering model instead of Cache Components.
const nextConfig: NextConfig = {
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
