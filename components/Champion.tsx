"use client";

import confetti from "canvas-confetti";
import Link from "next/link";
import { useEffect, useState } from "react";
import { artistLine, song, YEARS } from "@/lib/songs";
import { dropTournament, useSave } from "@/lib/store";
import { sfx } from "@/lib/sfx";
import { podium, shuffle, type Tournament } from "@/lib/tournament";
import { Board } from "./Board";
import { Gage } from "./Gage";
import { ShareButton } from "./ShareButton";
import { PlayCover, SongLine } from "./SongBits";

export function Champion({ t }: { t: Tournament }) {
  const p = podium(t)!;
  const s = song(p.first);
  const { trophies } = useSave();
  const [suggested] = useState(() => {
    const others = YEARS.filter((y) => String(y) !== t.key);
    const open = others.filter((y) => !trophies.some((x) => x.key === String(y)));
    return shuffle(open.length ? open : others)[0];
  });
  const party = t.players.length > 1;
  const right = t.players.filter((_, i) => t.picks[i] === p.first);

  useEffect(() => {
    sfx("win");
    const fire = (x: number, angle: number) =>
      confetti({
        particleCount: 90, spread: 70, angle, origin: { x, y: 0.7 },
        colors: ["#ffdf3d", "#ffffff", "#ff4f3f"], disableForReducedMotion: true,
      });
    fire(0, 60);
    fire(1, 120);
    const timer = setTimeout(() => { fire(0.2, 80); fire(0.8, 100); }, 700);
    return () => clearTimeout(timer);
  }, []);

  const goals = t.matches.reduce((n, m) => {
    if (!m.result) return n;
    return n + (m.a === p.first ? m.result.sa : m.b === p.first ? m.result.sb : 0);
  }, 0);

  const title = t.key === "champions" ? "la Coupe des champions" : `le Tournoi ${t.key}`;
  const share = [
    `🏆 ${s.title} (${s.artist}) remporte ${title} !`,
    `🥈 ${song(p.second).title} (${song(p.second).artist})`,
    ...(p.third ? [`🥉 ${song(p.third).title} (${song(p.third).artist})`] : []),
    "La Coupe du Son",
  ].join("\n");

  return (
    <>
      <section className="champion">
        <PlayCover s={s} size={500} />
        <div>
          <p className="lead">🏆 {t.key === "champions" ? "Meilleure chanson de 2013 à 2026" : `Chanson de l’année ${t.key}`}</p>
          <h2>{s.title}</h2>
          <p className="lead">{artistLine(s)}</p>
          <p>{goals} buts marqués sur la route du titre.</p>
          <p>
            {right.length
              ? party ? `Pronostic gagnant pour ${right.join(", ")} !` : "Et tu l’avais pronostiqué. Quel flair !"
              : party ? "Personne ne l’avait vu venir." : `Tu avais misé sur ${song(t.picks[0]).title}. Raté !`}
          </p>
          <ol className="podium">
            <li><span>2e</span><SongLine id={p.second} /></li>
            {p.third && <li><span>3e</span><SongLine id={p.third} /></li>}
          </ol>
          <div className="actions">
            <ShareButton text={share} />
            <button className="btn ghost" onClick={() => dropTournament(t.key)}>Refaire ce tournoi</button>
            <Link className="btn ghost" href={`/tournoi/${suggested}`}>Jouer {suggested}</Link>
          </div>
        </div>
      </section>
      {party && t.matches.some((m) => m.result?.votes) && <Gage t={t} />}
      <Board t={t} />
    </>
  );
}
