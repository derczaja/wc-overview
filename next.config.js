/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ["flagcdn.com", "upload.wikimedia.org", "countryflagsapi.com", "cdn.soccerwiki.org"]
  }
};
module.exports = nextConfig;

