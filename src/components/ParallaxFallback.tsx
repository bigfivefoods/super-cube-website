"use client";

import { useEffect } from "react";

/**
 * Parallax for browsers without CSS scroll-driven animations (globals.css "Parallax").
 * Writes the scroll offset (capped at one screen, the range the CSS animation uses) to
 * --sc-scroll on <html>, at most once per frame, from a passive listener. Does nothing where
 * the CSS version works, for reduced motion, or once the hero is off screen. No layout reads
 * beyond scrollY/innerHeight, so it never forces a reflow.
 */
export function ParallaxFallback() {
  useEffect(() => {
    if (typeof CSS !== "undefined" && CSS.supports?.("animation-timeline: scroll()")) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    const root = document.documentElement;
    let frame = 0;
    let last = -1;
    const write = () => {
      frame = 0;
      const y = Math.min(Math.max(window.scrollY, 0), window.innerHeight);
      if (y === last) return;
      last = y;
      root.style.setProperty("--sc-scroll", String(Math.round(y)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(write);
    };
    write();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
      root.style.removeProperty("--sc-scroll");
    };
  }, []);
  return null;
}
