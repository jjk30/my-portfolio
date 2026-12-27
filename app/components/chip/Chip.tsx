"use client";

import { useEffect, useRef } from "react";

/**
 * The 3D chip. three.js and the scene are only downloaded in the browser, after
 * the page has painted. Without WebGL, the "nogl" class on <html> switches the
 * page to its flat version.
 */
export default function Chip() {
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = stage.current;
    if (!host) return;

    let cancelled = false;
    let destroy: (() => void) | undefined;
    let timer: number | undefined;

    const load = async () => {
      try {
        const { createScene } = await import("./scene");
        if (!cancelled) destroy = createScene(host);
      } catch {
        if (!cancelled) document.documentElement.classList.add("nogl");
      }
    };

    // A frame, then a task: the text is on screen before the download starts.
    const paint = requestAnimationFrame(() => {
      timer = window.setTimeout(load);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(paint);
      window.clearTimeout(timer);
      destroy?.();
      document.documentElement.classList.remove("nogl");
    };
  }, []);

  return <div ref={stage} aria-hidden="true" />;
}
