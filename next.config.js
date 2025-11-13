/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
  images: {
    domains: ['brambl.hb.vkcs.cloud'],
  },
};

module.exports = nextConfig;
