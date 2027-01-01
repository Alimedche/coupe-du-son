"use client";

import { useEffect, useState } from "react";
import { sfx } from "@/lib/sfx";
import { saveTournament } from "@/lib/store";
import { lastPlayers, playerScores, shuffle, type Tournament } from "@/lib/tournament";

const SPINS = 16;

/** Score des joueurs pendant le tournoi. */
export function Scores({ t }: { t: Tournament }) {
  return (
    <ul className="scores" aria-label="Score des joueurs">
      {playerScores(t).map((pts, i) => <li key={i}>{t.players[i]} <b>{pts}</b></li>)}
    </ul>
  );
}

/** Classement final des joueurs, puis tirage du gage pour le dernier. */
export function Gage({ t }: { t: Tournament }) {
  const [spin, setSpin] = useState(0);
  const [preview, setPreview] = useState("");
  const scores = playerScores(t);
  const order = t.players.map((_, i) => i).sort((a, b) => scores[b] - scores[a]);
  const last = lastPlayers(t);
  const gage = t.gage;
  const pool = t.gages ?? [];

  useEffect(() => {
    if (!spin) return;
    const timer = setTimeout(() => {
      const text = shuffle((t.gages ?? []).filter((g) => g !== t.gage?.text && g !== preview))[0] ?? preview;
      if (spin > 1) {
        sfx("pop");
        setPreview(text);
      } else {
        sfx("whistle");
        saveTournament({
          ...t,
          gage: { player: t.gage?.player ?? shuffle(lastPlayers(t))[0], text, swapped: !!t.gage },
        });
      }
      setSpin(spin - 1);
    }, 70 + (SPINS - spin) * 9);
    return () => clearTimeout(timer);
  }, [spin, preview, t]);

  const draw = () => {
    setPreview("");
    setSpin(SPINS);
  };

  return (
    <section className={`panel verdict ${pool.length ? "" : "solo"}`}>
      <div>
        <h2>Classement des joueurs</h2>
        <ol className="ranking">
          {order.map((i) => (
            <li key={i}>
              <span>{1 + scores.filter((s) => s > scores[i]).length}.</span>
              <b>{t.players[i]}</b>
              <span>{scores[i]} point{scores[i] > 1 ? "s" : ""}</span>
            </li>
          ))}
        </ol>
      </div>
      {pool.length > 0 && (
        <div className="gage">
          <h2>{gage ? `Gage pour ${t.players[gage.player]}` : "Le gage du perdant"}</h2>
          {spin > 0 ? (
            <p className="gage-text spinning" aria-hidden="true">{preview || "…"}</p>
          ) : gage ? (
            <>
              <p className="gage-text" role="status">{gage.text}</p>
              {last.length > 1 && <p>Égalité en bas du classement : le sort a désigné {t.players[gage.player]}.</p>}
              {!gage.swapped && pool.length > 1 && (
                <button className="link" onClick={draw}>Changer de gage (une seule fois)</button>
              )}
            </>
          ) : (
            <>
              <p>
                {last.length > 1
                  ? `${last.map((i) => t.players[i]).join(" et ")} sont à égalité en bas du classement. Le sort va choisir.`
                  : `${t.players[last[0]]} finit en dernière position. Il va falloir payer.`}
              </p>
              <button className="btn big" onClick={draw}>Tirer le gage</button>
            </>
          )}
        </div>
      )}
    </section>
  );
}
