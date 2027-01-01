"use client";

import { useState } from "react";

export function ShareButton({ text }: { text: string }) {
  const [label, setLabel] = useState("Partager");
  const share = async () => {
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setLabel("Résultat copié");
    } catch (e) {
      if ((e as Error).name !== "AbortError") setLabel("Copie impossible");
    }
  };
  return <button className="btn" onClick={share}>{label}</button>;
}
