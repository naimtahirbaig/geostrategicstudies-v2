/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['localhost'],
  },
  // Article PDFs are open access: allow repositories such as Zenodo to fetch them.
  async headers() {
    return [{ source: '/papers-pdf/:path*', headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }] }];
  },
};

module.exports = nextConfig;
