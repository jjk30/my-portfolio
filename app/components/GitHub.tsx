"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import {
  dayAt,
  getContributions,
  getSavedContributions,
  longDate,
  plural,
  refreshContributions,
  subscribeContributions,
} from "../contributions";
import { GITHUB_URL } from "../data";
import { SHADES } from "./chip/shades";
import Logo from "./Logo";
import NewTab from "./NewTab";

const REFRESH_MS = 60_000;

export default function GitHub() {
  const board = useRef<HTMLDivElement>(null);
  const { start, levels, total } = useSyncExternalStore(
    subscribeContributions,
    getContributions,
    getSavedContributions,
  );

  // Checks on load, every minute while the tab is open, and when the visitor comes back to it.
  useEffect(() => {
    const url = board.current?.dataset.live;
    if (!url) return;
    const refresh = () => void refreshContributions(url);
    refresh();
    const timer = window.setInterval(refresh, REFRESH_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const from = longDate(dayAt(start, 0));
  const to = longDate(dayAt(start, levels.length - 1));

  return (
    <>
      <section id="github">
        <div className="head over">
          <div>
            <h2>GitHub</h2>
            <p className="mute">
              <strong id="total">{plural(total)}</strong> in the last year, as memory for the chip. Each block is one day, and taller means a busier day.
            </p>
          </div>
          <NewTab href={GITHUB_URL} className="src">
            <Logo name="github" />
            github.com/jjk30
          </NewTab>
        </div>
        <div
          ref={board}
          id="yr"
          data-live="/api/contributions"
          role="img"
          aria-label={`GitHub contribution graph: ${plural(total)} from ${from} to ${to}.`}
        />
        {/* The flat version, for browsers without WebGL. */}
        <div id="flat" aria-hidden="true">
          {Array.from(levels, (level, i) => (
            <i key={i} style={{ background: SHADES.dark[Number(level)] }} />
          ))}
        </div>
      </section>
      {/* The 3D board fills this in and moves it to the pointer. */}
      <div id="tip" role="status" />
    </>
  );
}
