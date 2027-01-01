"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { stop } from "@/lib/player";
import { update, useSave } from "@/lib/store";
import { CupLogo, InstagramLogo, SoundIcon } from "./Logos";

const LINKS = [
  { href: "/", label: "Tournois" },
  { href: "/blind-test", label: "Blind test" },
  { href: "/palmares", label: "Palmarès" },
  { href: "/regles", label: "Règles" },
];

export function Header() {
  const path = usePathname();
  const { muted } = useSave();

  // La musique s'arrête quand on change de page.
  useEffect(() => stop, [path]);

  return (
    <header className="header">
      <Link href="/" className="logo"><CupLogo />La Coupe du Son</Link>
      <nav aria-label="Navigation principale">
        {LINKS.map((l) => {
          const active = l.href === "/" ? path === "/" || path.startsWith("/tournoi") : path === l.href;
          return (
            <Link key={l.href} href={l.href} aria-current={active ? "page" : undefined}>{l.label}</Link>
          );
        })}
      </nav>
      <button
        className="sound"
        aria-label={muted ? "Activer les bruitages" : "Couper les bruitages"}
        title={muted ? "Activer les bruitages" : "Couper les bruitages"}
        onClick={() => update((s) => ({ muted: !s.muted }))}
      >
        <SoundIcon muted={muted} />
      </button>
      <a
        className="insta"
        href="https://www.instagram.com/by.aliim_/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="@by.aliim_ sur Instagram"
      >
        <InstagramLogo />
        <span>@by.aliim_</span>
      </a>
    </header>
  );
}
