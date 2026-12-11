const { PHASE_DEVELOPMENT_SERVER } = require("next/constants");

/** @type {import('next').NextConfig} */
module.exports = (phase) => ({
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
  output: "standalone",
  serverExternalPackages: ["bcryptjs", "jsonwebtoken"],
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  outputFileTracingExcludes: {
    "*": [
      "node_modules/@swc/core-*",
      "node_modules/@biomejs/**",
      "node_modules/typescript/**",
      "node_modules/eslint/**",
      "node_modules/eslint-config-next/**",
      "node_modules/@typescript-eslint/**",
      "node_modules/@types/**",
      "public/assets/aistudio/**",
      "data/.auth-secrets.json",
      "data/workspace.json",
      "data/agent_memory.db",
      "data/agent_memory.db-wal",
      "data/agent_memory.db-shm",
    ],
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "source.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "ext.same-assets.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "ugc.same-assets.com",
        pathname: "/**",
      },
    ],
  },
});
