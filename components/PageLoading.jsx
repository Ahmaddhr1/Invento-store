"use client";
// Instant feedback: the moment a link is tapped, the next page's outline
// covers the old page (under the header) until the new one is ready. Pages
// that are already here open before it has time to show.
// It also marks photo boxes as ready once their photo arrived, which stops
// their shimmer (see "photo boxes" in globals.css).
import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const START = "store:navigate";
export const announce = (href) => window.dispatchEvent(new CustomEvent(START, { detail: href }));

const Bar = ({ w, h = 14 }) => <div className="shimmer" style={{ width: w, height: h, borderRadius: 8 }} />;

function ProductOutline() {
  return (
    <div className="wrap pdp">
      <div className="shimmer stage-outline" />
      <div className="outline-text">
        <Bar w="30%" />
        <Bar w="80%" h={40} />
        <Bar w="25%" h={24} />
        <Bar w="100%" />
        <Bar w="90%" />
        <Bar w="100%" h={54} />
      </div>
    </div>
  );
}

function GridOutline() {
  return (
    <div className="wrap outline-list">
      <Bar w="min(320px, 70%)" h={48} />
      <Bar w={110} />
      <div className="grid">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="card">
            <div className="card-media shimmer" />
            <Bar w="70%" />
            <Bar w="35%" />
          </div>
        ))}
      </div>
    </div>
  );
}

const readable = (path) => {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
};

export default function PageLoading({ label }) {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const [next, setNext] = useState(null);

  // Arrived (or the address changed some other way): take the outline away.
  useEffect(() => setNext(null), [pathname, search]);

  useEffect(() => {
    let wait;
    let giveUp;
    const begin = (href) => {
      const u = new URL(href, window.location.href);
      if (u.origin !== window.location.origin) return;
      if (readable(u.pathname) === readable(window.location.pathname) && u.search === window.location.search) return;
      const from = window.location.href;
      clearTimeout(wait);
      clearTimeout(giveUp);
      wait = setTimeout(() => window.location.href === from && setNext(u.pathname), 90);
      giveUp = setTimeout(() => setNext(null), 12000);
    };
    const onClick = (e) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.("a[href]");
      if (a && !a.target && !a.hasAttribute("download") && !a.classList.contains("page-btn")) begin(a.href);
    };
    const onStart = (e) => begin(e.detail);
    const onPop = () => {
      clearTimeout(wait);
      setNext(null);
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener(START, onStart);
    window.addEventListener("popstate", onPop);
    return () => {
      clearTimeout(wait);
      clearTimeout(giveUp);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener(START, onStart);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  useEffect(() => {
    const ready = (img) => img.parentElement?.setAttribute("data-ready", "");
    const on = (e) => e.target?.tagName === "IMG" && ready(e.target);
    document.addEventListener("load", on, true);
    document.addEventListener("error", on, true);
    document.querySelectorAll("img").forEach((i) => i.complete && i.currentSrc && ready(i));
    return () => {
      document.removeEventListener("load", on, true);
      document.removeEventListener("error", on, true);
    };
  }, []);

  if (!next) return null;
  return (
    <div className="page-outline" role="status" aria-label={label}>
      {next.startsWith("/p/") ? <ProductOutline /> : <GridOutline />}
    </div>
  );
}
