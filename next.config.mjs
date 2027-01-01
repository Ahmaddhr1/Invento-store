/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: {
    // Photos uploaded in Invento (UploadThing) are resized and turned into
    // WebP for each screen - see lib/img.js.
    remotePatterns: [
      { protocol: "https", hostname: "**.ufs.sh" },
      { protocol: "https", hostname: "utfs.io" },
    ],
    formats: ["image/webp"],
    // Same widths as lib/img.js. A photo's address never changes, so a resized
    // copy can be kept for a year.
    deviceSizes: [480, 640, 828, 1200, 1920],
    imageSizes: [128, 256],
    minimumCacheTTL: 60 * 60 * 24 * 365,
  },
};
export default nextConfig;
