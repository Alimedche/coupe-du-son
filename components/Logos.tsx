/** Une coupe dont le bol contient un égaliseur. Même dessin que app/icon.svg. */
export function CupLogo() {
  return (
    <svg className="cup-logo" viewBox="0 0 64 64" aria-hidden="true">
      <path fill="none" stroke="currentColor" strokeWidth="5" d="M15 13H5.5c0 12 4 18 13 20M49 13h9.5c0 12-4 18-13 20" />
      <path fill="currentColor" d="M13 5h38v19c0 11-6 18-15 20v7h10v8H18v-8h10v-7c-9-2-15-9-15-20z" />
      <path className="cup-bars" fill="none" strokeWidth="4.5" strokeLinecap="round" d="M21.5 18v6M28.5 13v18M35.5 17v11M42.5 14v9" />
    </svg>
  );
}

export function InstagramLogo() {
  return (
    <svg className="insta-logo" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.4" />
      <circle cx="17.4" cy="6.6" r="1.3" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path fill="currentColor" d="M4 9h4l5-4v14l-5-4H4z" />
      <path d={muted ? "M17 9.5l5 5M22 9.5l-5 5" : "M16.5 9a4.5 4.5 0 0 1 0 6M19 6a9 9 0 0 1 0 12"} />
    </svg>
  );
}
