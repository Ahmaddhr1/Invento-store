// Photos uploaded in Invento are the originals (often 3-5 MB from a phone).
// Sending those to a phone makes scrolling stutter, so photos from Invento's
// image storage go through Next.js' image optimizer instead: the browser
// picks a WebP at the size it actually shows (tens of KB, not megabytes).
// Other addresses are used as they are.
const OPTIMIZABLE = /^https:\/\/([a-z0-9-]+\.)*(ufs\.sh|utfs\.io)\//i;
const WIDTHS = [256, 640, 828, 1200, 1920];

export function pic(src, sizes = "100vw") {
  if (!src) return {};
  const base = { src, decoding: "async" };
  if (!OPTIMIZABLE.test(src)) return base;
  const url = (w) => `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;
  return { ...base, src: url(1200), srcSet: WIDTHS.map((w) => `${url(w)} ${w}w`).join(", "), sizes };
}

// Common "sizes" hints: how wide the photo shows on screen.
export const SIZES = {
  card: "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw",
  half: "(max-width: 860px) 100vw, 50vw",
  full: "100vw",
  thumb: "96px",
};
