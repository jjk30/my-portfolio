"use client";

import { useEffect, useState } from "react";
import { EMAIL } from "../data";

const RESET_MS = 1800;

export default function CopyEmail() {
  const [label, setLabel] = useState("Copy");

  useEffect(() => {
    if (label === "Copy") return;
    const timer = window.setTimeout(() => setLabel("Copy"), RESET_MS);
    return () => window.clearTimeout(timer);
  }, [label]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setLabel("Copied");
    } catch {
      // Clipboard blocked: select the address so it can be copied by hand.
      const address = document.getElementById("email");
      if (address) window.getSelection()?.selectAllChildren(address);
      setLabel("Select it");
    }
  };

  return (
    <button id="copy" type="button" aria-label="Copy email address" onClick={copy}>
      {label}
    </button>
  );
}
