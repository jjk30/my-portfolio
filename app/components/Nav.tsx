"use client";

import { useEffect, useRef, useState } from "react";
import { navLinks, RESUME_PATH } from "../data";
import NewTab from "./NewTab";
import ThemeSwitch from "./ThemeSwitch";

/** Up to 1040px wide, the links sit in a full-screen menu. Above that, they are a row in the header. */
const ROW = "(min-width: 1041px)";

export default function Nav() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close();
      button.current?.focus();
    };
    const row = window.matchMedia(ROW);
    window.addEventListener("keydown", onKey);
    row.addEventListener("change", close);
    return () => {
      window.removeEventListener("keydown", onKey);
      row.removeEventListener("change", close);
    };
  }, [open]);

  return (
    <header
      className={open ? "open" : undefined}
      onBlur={(event) => {
        // Tabbing out of the menu closes it
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <div className="top">
        <a href="#home" aria-label="JJ30, back to top" onClick={() => setOpen(false)}>
          J<span>J</span>30
        </a>
        <nav
          id="nav"
          aria-label="Sections"
          onClick={(event) => {
            if (event.target instanceof Element && event.target.closest("a")) setOpen(false);
          }}
        >
          {navLinks.map(({ label, id }) => (
            <a key={id} href={`#${id}`}>
              {label}
            </a>
          ))}
          <NewTab href={RESUME_PATH}>Resume</NewTab>
        </nav>
        <div className="ctl">
          <ThemeSwitch />
          <button
            ref={button}
            id="menu"
            type="button"
            aria-label={open ? "Close menu" : "Menu"}
            aria-expanded={open}
            aria-controls="nav"
            onClick={() => setOpen(!open)}
          >
            <i />
            <i />
          </button>
        </div>
      </div>
    </header>
  );
}
