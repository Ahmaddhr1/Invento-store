// Pages without filters are ready-made; an address with one of these goes to
// the "filter" version of the same page (see lib/shopPages.jsx).
const FILTERS = ["q", "category", "department", "room", "brand", "sale", "new", "featured", "sort", "inStock", "page", "focus"];
const filtered = (source, keys) => keys.map((key) => ({ source, has: [{ type: "query", key }], destination: `${source}/filter` }));

/** @type {import('next').NextConfig} */
const nextConfig = {
  rewrites: async () => ({
    beforeFiles: [...["/shop", "/categories/:id", "/brands/:name"].flatMap((s) => filtered(s, FILTERS)), ...["/categories", "/brands"].flatMap((s) => filtered(s, ["page"]))],
  }),
  // Pages already opened (or hovered) are reused for a minute or so.
  experimental: { staleTimes: { dynamic: 60, static: 180 } },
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
