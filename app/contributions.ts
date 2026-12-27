import { savedContributions, type Contributions } from "./data";

/* The GitHub section (React) and the 3D board (three.js) both read from here,
   so they always show the same data. It starts with the saved copy. */

let current: Contributions = savedContributions;
let askedAt = 0;
const listeners = new Set<() => void>();

export const getContributions = () => current;
export const getSavedContributions = () => savedContributions;

export function subscribeContributions(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The date of day `i` on a board that starts on `start`. */
export function dayAt(start: string, i: number) {
  const [y, m, d] = start.split("-").map(Number);
  return new Date(y, m - 1, d + i);
}

export const longDate = (date: Date) =>
  date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

export const plural = (n: number) => `${n.toLocaleString("en-US")} contribution${n === 1 ? "" : "s"}`;

function isContributions(d: unknown): d is Contributions & { counts: number[] } {
  if (typeof d !== "object" || d === null) return false;
  const { start, levels, counts, total } = d as Record<string, unknown>;
  return (
    typeof levels === "string" &&
    /^[0-4]{300,371}$/.test(levels) &&
    typeof start === "string" &&
    /^\d{4}-\d\d-\d\d$/.test(start) &&
    Number.isFinite(total) &&
    Array.isArray(counts) &&
    counts.length === levels.length
  );
}

const same = (a: Contributions, b: Contributions) =>
  a.start === b.start && a.levels === b.levels && String(a.counts) === String(b.counts);

/** Asks the route for fresh data. Any failure keeps what is on screen. */
export async function refreshContributions(url: string) {
  if (document.hidden || Date.now() - askedAt < 50_000) return;
  askedAt = Date.now();
  try {
    const res = await fetch(url);
    if (!res.ok) return;
    const { start, levels, counts, total } = await res.json().then((d: unknown) => {
      if (!isContributions(d)) throw new Error("unexpected data");
      return d;
    });
    const next: Contributions = { start, levels, counts, total };
    if (same(current, next)) return;
    current = next;
    listeners.forEach((listener) => listener());
  } catch {
    // Offline, blocked or malformed: keep what is on screen.
  }
}
