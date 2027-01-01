// Photos uploaded in Invento are the originals (often 3-5 MB from a phone).
// Sending those to a phone makes scrolling stutter, so photos from Invento's
// image storage go through Next.js' image optimizer instead: the browser
// picks a WebP at the size it actually shows (tens of KB, not megabytes).
// Other addresses are used as they are.
const OPTIMIZABLE = /^https:\/\/([a-z0-9-]+\.)*(ufs\.sh|utfs\.io)\//i;
// Keep in step with next.config.mjs. Few widths = photos are more often ready
// in the cache instead of being resized while the customer waits.
const WIDTHS = [128, 256, 480, 640, 828, 1200, 1920];

export function pic(src, sizes = "100vw") {
  if (!src) return {};
  const base = { src, decoding: "async" };
  if (!OPTIMIZABLE.test(src)) return base;
  const url = (w) => `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;
  return { ...base, src: url(1200), srcSet: WIDTHS.map((w) => `${url(w)} ${w}w`).join(", "), sizes };
}

// Common "sizes" hints: how wide the photo shows on screen. Phones with very
// dense screens (3x) get about 2.5x the shown width: the eye can't tell, and
// the file is roughly half.
const DENSE = "(max-width: 640px) and (min-resolution: 2.5dppx)";
export const SIZES = {
  card: `${DENSE} 36vw, (max-width: 640px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 320px`,
  // category tiles in a sideways row: bigger when there are only a few
  tile: (n) => (n < 3 ? SIZES.wide : `${DENSE} 160px, (max-width: 760px) 240px, ${n < 5 ? 400 : 240}px`),
  wide: `${DENSE} 66vw, (max-width: 760px) 100vw, 400px`,
  // a category's own page: full width on a phone, a small photo on a computer
  cover: `${DENSE} 66vw, (max-width: 760px) 100vw, 160px`,
  half: `${DENSE} 66vw, (max-width: 860px) 100vw, 50vw`,
  full: `${DENSE} 66vw, 100vw`,
  thumb: "80px",
};
