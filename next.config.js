/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  swcMinify: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    domains: ["placeholder.svg", "v0.blob.vercel-storage.com"],
    unoptimized: true,
  },
  poweredByHeader: false,
  // Gera saída standalone para facilitar o deploy em ambiente Node
  output: "standalone",
}

module.exports = nextConfig
