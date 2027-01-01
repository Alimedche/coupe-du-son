"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { song, songsOf, YEARS, type Song } from "@/lib/songs";
import { championsByYear, useSave } from "@/lib/store";
import { MIN_CHAMPIONS } from "@/lib/tournament";
import { Cover } from "./SongBits";

/** Les 4 titres les plus populaires de l'année, sans répéter une pochette d'album. */
function showcase(year: number) {
  const byCover = new Map<string, Song>();
  for (const s of [...songsOf(year)].sort((a, b) => b.rank - a.rank))
    if (!byCover.has(s.cover)) byCover.set(s.cover, s);
  return [...byCover.values()].slice(0, 4);
}

export function Home() {
  const save = useSave();
  const router = useRouter();
  const champs = championsByYear(save.trophies);
  const crowned = YEARS.filter((y) => champs.has(String(y))).length;
  const unlocked = crowned >= MIN_CHAMPIONS;

  const random = () => {
    const open = YEARS.filter((y) => !champs.has(String(y)));
    const pool = open.length ? open : YEARS;
    router.push(`/tournoi/${pool[Math.floor(Math.random() * pool.length)]}`);
  };

  return (
    <>
      <section className="hero">
        <h1>16 tubes français. <br />Une seule coupe.</h1>
        <p>
          Choisis une année, fais le tirage au sort, puis départage les chansons match après match
          jusqu’à la finale.
        </p>
        <button className="btn" onClick={random}>Tirer une année au hasard</button>
        <Link href="/regles">Comment on joue ?</Link>
      </section>

      <section aria-label="Tournois par année" className="years">
        {[...YEARS].reverse().map((y) => {
          const trophy = champs.get(String(y));
          const t = save.current[String(y)];
          const running = t && t.phase !== "done";
          const list = trophy ? [song(trophy.first)] : showcase(y);
          return (
            <Link key={y} href={`/tournoi/${y}`} className={`year ${trophy ? "won" : ""}`}>
              <span className={`mosaic ${trophy ? "one" : ""}`}>
                {list.map((s) => <Cover key={s.id} s={s} />)}
              </span>
              <strong>{y}</strong>
              <span className="year-status">
                {running ? "Reprendre le tournoi" : trophy ? `🏆 ${song(trophy.first).title}` : "À jouer"}
              </span>
            </Link>
          );
        })}
      </section>

      <section className="panel champions-teaser">
        <div>
          <h2>La Coupe des champions</h2>
          <p>
            Les vainqueurs de chaque année s’affrontent pour le titre de meilleure chanson française
            de 2013 à 2026.{" "}
            {unlocked
              ? "Des finalistes repêchés au sort complètent le tableau."
              : `Elle s’ouvre dès que tu as sacré ${MIN_CHAMPIONS} champions.`}
          </p>
        </div>
        <div className="teaser-side">
          <p className="count"><b>{crowned}</b> sur {YEARS.length} champions</p>
          {unlocked && <Link className="btn" href="/tournoi/champions">Jouer la Coupe des champions</Link>}
        </div>
      </section>
    </>
  );
}
