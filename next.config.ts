import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    turbo: true,
    webpackBuildWorker: true
  },
  reactStrictMode: true,
  typescript: {
    ignoreBuildErrors: false
  },
  eslint: {
    ignoreDuringBuilds: true
  },
};

export default nextConfig;

