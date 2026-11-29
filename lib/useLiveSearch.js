"use client";
// Live search shared by the header panel and the shop's search box: waits
// until typing pauses (300 ms), then asks Invento for a few matching
// products plus the brands / departments / categories whose name matches.
// Older answers are dropped if a newer search was started.
import { useEffect, useRef, useState } from "react";

export function useLiveSearch(q, { limit = 6, scope = {}, delay = 300 } = {}) {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const ctrl = useRef(null);
  const scopeKey = JSON.stringify(scope);

  useEffect(() => {
    const term = q.trim();
    if (!term) {
      ctrl.current?.abort();
      setData(null);
      setBusy(false);
      return;
    }
    setBusy(true);
    const id = setTimeout(async () => {
      ctrl.current?.abort();
      const c = new AbortController();
      ctrl.current = c;
      try {
        const sp = new URLSearchParams({ q: term, limit: String(limit) });
        for (const [k, v] of Object.entries(JSON.parse(scopeKey))) if (v) sp.set(k, v);
        const res = await fetch(`/api/products?${sp}`, { signal: c.signal });
        setData(await res.json());
      } catch (e) {
        if (e.name !== "AbortError") setData({ items: [], total: 0, matches: {} });
      } finally {
        if (ctrl.current === c) setBusy(false);
      }
    }, delay);
    return () => clearTimeout(id);
  }, [q, limit, scopeKey, delay]);

  return { data, busy };
}

// Brand / department / category links that match the search.
export function shortcutsOf(data, t) {
  if (!data) return [];
  return [
    ...(data.matches?.brands || []).map((b) => ({ key: `b:${b.name}`, label: b.name, kind: t("Brand"), href: `/brands/${encodeURIComponent(b.name)}` })),
    ...(data.matches?.departments || []).map((d) => ({ key: `d:${d.name}`, label: d.name, kind: t("Department"), href: `/shop?department=${encodeURIComponent(d.name)}` })),
    ...(data.matches?.categories || []).map((c) => ({ key: `c:${c.id}`, label: c.name, kind: t("Category"), href: `/categories/${c.id}` })),
  ];
}
