/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
  images: {
    domains: ['brambl.hb.vkcs.cloud', 'hb.vkcs.cloud'],
  },
};

module.exports = nextConfig;
