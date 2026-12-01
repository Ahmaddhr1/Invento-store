"use client";
import { useEffect, useState } from "react";

// True on phones and tablets (touch, small screens). The scroll-linked parallax,
// clip-path reveals and big zoom animations are skipped there: they make a
// phone's graphics chip repaint every frame and scrolling stutters.
export default function useCalm() {
  const [calm, setCalm] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 860px), (hover: none)");
    const on = () => setCalm(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return calm;
}
