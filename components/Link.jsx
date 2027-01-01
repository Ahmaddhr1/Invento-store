"use client";
// next/link, minus the background requests: by default every link on screen
// asks the server for its page, whether or not anyone opens it. Here a page is
// fetched ahead only when the mouse rests on its link.
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

export default function Link({ href, onMouseEnter, onMouseLeave, ...rest }) {
  const router = useRouter();
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <NextLink
      {...rest}
      href={href}
      prefetch={false}
      onMouseEnter={(e) => {
        onMouseEnter?.(e);
        if (!window.matchMedia("(hover: hover)").matches) return;
        timer.current = setTimeout(() => router.prefetch(href), 70);
      }}
      onMouseLeave={(e) => {
        onMouseLeave?.(e);
        clearTimeout(timer.current);
      }}
    />
  );
}
