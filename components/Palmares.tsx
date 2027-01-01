"use client";

import Link from "next/link";
import { song, YEARS } from "@/lib/songs";
import { championsByYear, update, useSave } from "@/lib/store";
import { ShareButton } from "./ShareButton";
import { SongLine } from "./SongBits";

export function Palmares() {
  const save = useSave();
  const champs = championsByYear(save.trophies);
  const supreme = champs.get("champions");
  const won = YEARS.filter((y) => champs.has(String(y)));

  const count = new Map<string, number>();
  for (const y of won) {
    const a = song(champs.get(String(y))!.first).artist;
    count.set(a, (count.get(a) ?? 0) + 1);
  }
  const top = [...count].sort((a, b) => b[1] - a[1])[0];
  const text = [
    "🏆 Mon palmarès de la chanson française",
    ...won.map((y) => { const s = song(champs.get(String(y))!.first); return `${y} : ${s.title} (${s.artist})`; }),
    ...(supreme ? [`👑 Champion des champions : ${song(supreme.first).title}`] : []),
  ].join("\n");

  return (
    <>
      <h1 className="page-title">Palmarès</h1>
      {save.ready && !save.trophies.length && (
        <section className="panel narrow">
          <h2>La vitrine est vide</h2>
          <p>Joue un premier tournoi et son champion s’affichera ici.</p>
          <Link className="btn" href="/">Choisir une année</Link>
        </section>
      )}
      {save.trophies.length > 0 && (
        <>
          <dl className="stats">
            <div><dt>Tournois joués</dt><dd>{save.trophies.length}</dd></div>
            {top && <div><dt>Artiste le plus titré</dt><dd>{top[0]} ({top[1]})</dd></div>}
            {supreme && <div><dt>Champion des champions</dt><dd>{song(supreme.first).title}</dd></div>}
            {save.blindBest > 0 && <div><dt>Record au blind test</dt><dd>{save.blindBest}</dd></div>}
          </dl>
          <ol className="plain cabinet">
            {YEARS.map((y) => {
              const t = champs.get(String(y));
              return (
                <li key={y} className={t ? "panel tight" : "panel tight empty"}>
                  <strong>{y}</strong>
                  {t ? <SongLine id={t.first} /> : <Link href={`/tournoi/${y}`}>Jouer ce tournoi</Link>}
                </li>
              );
            })}
          </ol>
          <div className="actions">
            <ShareButton text={text} />
            <button
              className="link"
              onClick={() =>
                confirm("Effacer tous les champions, les tournois en cours et les records ?") &&
                update(() => ({ trophies: [], current: {}, blindBest: 0 }))
              }
            >
              Vider la vitrine
            </button>
          </div>
        </>
      )}
    </>
  );
}
