"use client";
// A row that scrolls sideways only. Phones swipe it; with a mouse, arrow
// buttons appear at whichever end still has something to show.
import { useCallback, useEffect, useRef, useState } from "react";
import { useSite } from "./Providers";
import { ChevronLeft, ChevronRight } from "./Icons";

export default function Row({ className, small = false, children, ...rest }) {
  const { t } = useSite();
  const ref = useRef(null);
  const [more, setMore] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    // right-to-left rows start at 0 and count down
    const x = getComputedStyle(el).direction === "rtl" ? max + el.scrollLeft : el.scrollLeft;
    const next = { left: x > 4, right: x < max - 4 };
    setMore((m) => (m.left === next.left && m.right === next.right ? m : next));
  }, []);

  useEffect(() => {
    const el = ref.current;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);
  // filters change what's in the row without changing its own size
  useEffect(measure, [children, measure]);

  const go = (dir) => {
    const el = ref.current;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: calm ? "auto" : "smooth" });
  };

  return (
    <div className={`row-scroll ${small ? "small" : ""} ${more.left ? "more-left" : ""} ${more.right ? "more-right" : ""}`}>
      <div ref={ref} className={className} onScroll={measure} {...rest}>
        {children}
      </div>
      {more.left && (
        <button type="button" className="row-btn at-left" onClick={() => go(-1)} aria-label={t("Scroll left")}>
          <ChevronLeft width={20} height={20} />
        </button>
      )}
      {more.right && (
        <button type="button" className="row-btn at-right" onClick={() => go(1)} aria-label={t("Scroll right")}>
          <ChevronRight width={20} height={20} />
        </button>
      )}
    </div>
  );
}
