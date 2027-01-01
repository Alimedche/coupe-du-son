"use client";

import { useCallback, useEffect, useState } from "react";
import { preload, stop } from "@/lib/player";
import { artistLine, song } from "@/lib/songs";
import { sfx } from "@/lib/sfx";
import { shootout, winnerOf, type Match, type Result } from "@/lib/tournament";
import { PlayCover } from "./SongBits";

const LINES = {
  draw: ["Personne ne lâche le refrain, un point partout.", "Match nul, les deux vestiaires râlent."],
  close: ["{w} passe au bout du suspense !", "{w} l’emporte d’une courte tête.", "{w} fait chanter le stade !"],
  big: ["{w} met le feu au stade !", "Leçon de musique signée {w}.", "{w} n’a laissé que des miettes."],
  pens: ["{w} garde son sang-froid aux tirs au but !", "Quelle séance ! {w} passe."],
};

function comment(m: Match, r: Result) {
  const w = winnerOf({ ...m, result: r });
  const kind = w === null ? "draw" : r.pens ? "pens" : Math.abs(r.sa - r.sb) > 1 ? "big" : "close";
  const list = LINES[kind];
  return list[Math.floor(Math.random() * list.length)].replace("{w}", w === null ? "" : song(w).title);
}

export function MatchView({
  match, players, first, onDone, showYear,
}: { match: Match; players: string[]; /** Joueur qui vote en premier sur ce match. */ first: number; onDone: (r: Result) => void; showYear: boolean }) {
  const [votes, setVotes] = useState<("a" | "b")[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [text, setText] = useState("");
  const [shots, setShots] = useState(0);
  const party = players.length > 1;
  const knockout = match.round !== "G";
  const a = song(match.a);
  const b = song(match.b);

  useEffect(() => preload([match.a, match.b]), [match.a, match.b]);

  const settle = useCallback((r: Result) => {
    const full = knockout && r.sa === r.sb ? { ...r, pens: shootout() } : r;
    setResult(full);
    setText(comment(match, full));
    if (!full.pens) sfx(full.sa === full.sb ? "whistle" : "goal");
  }, [knockout, match]);

  const vote = useCallback((side: "a" | "b") => {
    const all = [...votes, side];
    setVotes(all);
    sfx("pop");
    if (all.length === players.length) {
      const sa = all.filter((v) => v === "a").length;
      // Les votes arrivent dans l'ordre de passage : on les remet dans l'ordre des joueurs.
      const n = players.length;
      settle({ sa, sb: n - sa, votes: players.map((_, i) => all[(i - first + n) % n]) });
    }
  }, [votes, players, first, settle]);

  const pens = result?.pens;
  const totalShots = pens ? pens.a.length + pens.b.length : 0;
  const pensOver = shots >= totalShots;

  // Les tirs au but s'affichent un par un.
  useEffect(() => {
    if (!pens || pensOver) return;
    const timer = setTimeout(() => {
      const list = shots % 2 ? pens.b : pens.a;
      sfx(list[Math.floor(shots / 2)] ? "goal" : "miss");
      setShots(shots + 1);
    }, 520);
    return () => clearTimeout(timer);
  }, [pens, pensOver, shots]);

  const next = useCallback(() => {
    if (!result) return;
    stop();
    onDone(result);
  }, [result, onDone]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (result) {
        if (e.key === "ArrowRight" && pensOver) next();
        return;
      }
      const side = e.key === "ArrowLeft" ? "a" : e.key === "ArrowRight" ? "b" : null;
      if (!side) return;
      e.preventDefault();
      if (party) vote(side);
      else settle(side === "a" ? { sa: 2, sb: 1 } : { sa: 1, sb: 2 });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [result, pensOver, next, party, vote, settle]);

  const winner = result && pensOver ? winnerOf({ ...match, result }) : null;

  const side = (key: "a" | "b") => {
    const s = key === "a" ? a : b;
    const state = winner === null ? "" : winner === s.id ? "winner" : "loser";
    return (
      <article className={`contender ${key} ${state}`}>
        <PlayCover s={s} size={500} />
        <h3>{s.title}</h3>
        <p>{artistLine(s)}{showYear ? `, ${s.year}` : ""}</p>
        {!result && (party ? (
          <button className="btn" onClick={() => vote(key)}>Voter</button>
        ) : (
          <div className="vote">
            <button className="btn" onClick={() => settle(key === "a" ? { sa: 2, sb: 1 } : { sa: 1, sb: 2 })}>
              Je préfère<small>gagne 2-1</small>
            </button>
            <button className="btn ghost" onClick={() => settle(key === "a" ? { sa: 3, sb: 0 } : { sa: 0, sb: 3 })}>
              J’adore<small>écrase 3-0</small>
            </button>
          </div>
        ))}
        {pens && (
          <ol className="pens" aria-label={`Tirs au but de ${s.title}`}>
            {/* Toujours 5 cases au départ, pour ne pas dévoiler la fin de la séance. */}
            {Array.from({ length: Math.max(5, Math.ceil(shots / 2)) }, (_, i) => {
              const ok = pens[key][i];
              const visible = i * 2 + (key === "b" ? 1 : 0) < shots;
              return <li key={i} className={visible ? (ok ? "in" : "out") : ""}>{visible ? (ok ? "✓" : "✕") : ""}</li>;
            })}
          </ol>
        )}
      </article>
    );
  };

  return (
    <section className="arena" aria-label={`${a.title} contre ${b.title}`}>
      {side("a")}
      <div className="middle">
        <div className="circle">{result ? <span className="score">{result.sa}-{result.sb}</span> : "VS"}</div>
        <div className="middle-text" aria-live="polite">
          {!result && party && <p className="turn">À {players[(first + votes.length) % players.length]} de voter</p>}
          {!result && !party && (
            <button className="btn ghost tie-btn" onClick={() => settle({ sa: 1, sb: 1 })}>
              J’hésite<small>{knockout ? "tirs au but, au hasard" : "match nul 1-1"}</small>
            </button>
          )}
          {result && !pensOver && <p>Tirs au but…</p>}
          {result && pensOver && (
            <>
              <p>{text}</p>
              <button className="btn" autoFocus onClick={next}>{match.round === "F" ? "Remettre la coupe" : "Match suivant"}</button>
            </>
          )}
        </div>
      </div>
      {side("b")}
      {!result && (
        <p className="hint">
          {party
            ? "Le score, c’est le nombre de voix. La majorité l’emporte."
            : knockout
              ? "Ici, seule la victoire compte : 2-1 ou 3-0, ta chanson passe au tour suivant."
              : "Dans les deux cas, ta chanson gagne 3 points. Un 3-0 l’aide à passer devant en cas d’égalité dans le groupe."}
        </p>
      )}
    </section>
  );
}
