/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
      // Only allow local images, no external domains
      unoptimized: false,
      remotePatterns: []
  }
};
module.exports = nextConfig;

