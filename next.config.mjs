/** @type {import('next').NextConfig} */
const year = 'public, max-age=31536000, immutable';

const nextConfig = {
  // Images are pre-sized WebP files; no Vercel image transformations.
  images: { unoptimized: true },
  poweredByHeader: false,
  async headers() {
    return [
      { source: '/img/:path*', headers: [{ key: 'Cache-Control', value: year }] },
      // Rename a logo or the film if it ever changes: browsers keep these for a year.
      { source: '/:file(logo-gold.svg|logo-white.svg|signature.mp4)', headers: [{ key: 'Cache-Control', value: year }] },
      { source: '/fonts-licence/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400' }] },
    ];
  },
};

export default nextConfig;
