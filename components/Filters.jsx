"use client";
// The shop's filters. Each group is a list of choices: department or room
// (whatever the store sells by), category, brand, "on sale / in stock", sort.
//   phones and tablets: one Filters button that opens a panel with every list
//   desktop: the same groups as select boxes, in one line
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { useSite } from "./Providers";
import { Close, Sliders } from "./Icons";

const MAX = 14; // a longer list starts folded

function Group({ g }) {
  const { t } = useSite();
  const [all, setAll] = useState(false);
  const more = !all && g.options.length > MAX + 2;
  const shown = more ? g.options.filter((o, i) => i < MAX || o.on) : g.options;
  return (
    <section className="filter-group" role="group" aria-label={g.label}>
      <h3>{g.label}</h3>
      <div className="filter-list">
        {shown.map((o) => (
          <button key={o.value} type="button" className="chip" aria-pressed={o.on} onClick={o.pick}>
            {o.label}
          </button>
        ))}
        {more && (
          <button type="button" className="chip filter-more" onClick={() => setAll(true)}>
            {t("+{0} more", { 0: g.options.length - shown.length })}
          </button>
        )}
      </div>
    </section>
  );
}

export function FilterSelects({ groups }) {
  return groups
    .filter((g) => !g.phoneOnly)
    .map((g) => {
      const options = g.select || g.options;
      return (
        <select key={g.key} className="select filter-select" aria-label={g.label} value={options.find((o) => o.on)?.value ?? ""} onChange={(e) => options.find((o) => o.value === e.target.value)?.pick()}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.value ? o.label : o.title || o.label}
            </option>
          ))}
        </select>
      );
    });
}

export function FilterButton({ groups, count, total, onClear }) {
  const { t } = useSite();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    // Turned into a desktop layout (a tablet turned sideways): the panel goes.
    const wide = window.matchMedia("(min-width: 1024px)");
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <>
      <button type="button" className="chip filter-btn" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
        <Sliders />
        {t("Filters")}
        {count > 0 && <span className="filter-count">{count}</span>}
      </button>
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <>
                <motion.div key="scrim" className="scrim" onClick={() => setOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} />
                <motion.div key="panel" className="filter-panel" role="dialog" aria-modal="true" aria-label={t("Filters")} initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
                  <div className="sheet-head">
                    <h2 style={{ fontSize: 26 }}>{t("Filters")}</h2>
                    <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label={t("Close")}>
                      <Close />
                    </button>
                  </div>
                  <div className="sheet-body">
                    {groups.map((g) => (
                      <Group key={g.key} g={g} />
                    ))}
                  </div>
                  <div className="filter-foot">
                    <button type="button" className="btn btn-ghost" onClick={onClear} disabled={!count}>
                      {t("Clear filters")}
                    </button>
                    <button type="button" className="btn btn-primary" onClick={() => setOpen(false)}>
                      {total === 1 ? t("Show 1 product") : t("Show {0} products", { 0: total })}
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
