"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { song, songsOf, YEARS } from "@/lib/songs";
import { championsByYear, dropTournament, saveTournament, update, useSave } from "@/lib/store";
import { GAGES } from "@/lib/gages";
import { sfx } from "@/lib/sfx";
import {
  bracketSize, callVar, firstMatches, GROUP_LETTERS, makeDraw, MIN_CHAMPIONS, nextMatch, play, podium, ROUND_NAMES, shuffle,
  type Mode, type Result, type Tournament,
} from "@/lib/tournament";
import { Board } from "./Board";
import { Champion } from "./Champion";
import { Scores } from "./Gage";
import { MatchView } from "./MatchView";
import { Cover, PlayCover, SongLine } from "./SongBits";

const MAX_PLAYERS = 6;

export function TournamentGame({ cle }: { cle: string }) {
  const save = useSave();
  const t = save.current[cle];
  const name = cle === "champions" ? "Coupe des champions" : `Tournoi ${cle}`;

  if (!save.ready) return <h1 className="page-title">{name}</h1>;

  return (
    <>
      <div className="title-row">
        <h1 className="page-title">{name}</h1>
        {t && t.phase !== "done" && (
          <button
            className="link"
            onClick={() => confirm("Abandonner ce tournoi et refaire un tirage ?") && dropTournament(cle)}
          >
            Recommencer
          </button>
        )}
      </div>
      {!t && <Setup cle={cle} />}
      {t?.phase === "draw" && <Draw t={t} />}
      {t?.phase === "picks" && <Picks t={t} />}
      {t?.phase === "play" && <Play t={t} />}
      {t?.phase === "done" && <Champion t={t} />}
    </>
  );
}

function Setup({ cle }: { cle: string }) {
  const save = useSave();
  const [mode, setMode] = useState<Mode>("coupe");
  const [party, setParty] = useState(save.players.length > 1);
  const [names, setNames] = useState<string[]>(save.players.length > 1 ? save.players : ["", ""]);

  const [gageOn, setGageOn] = useState(true);
  const [own, setOwn] = useState(save.ownGages.join("\n"));

  const isChampions = cle === "champions";
  const winners = YEARS.flatMap((y) => championsByYear(save.trophies).get(String(y)) ?? []);
  const size = isChampions ? bracketSize(winners.length) : 16;

  if (isChampions && winners.length < MIN_CHAMPIONS)
    return (
      <section className="panel narrow">
        <h2>Pas encore assez de champions</h2>
        <p>
          Tu en as sacré {winners.length} sur les {MIN_CHAMPIONS} nécessaires. Joue d’autres années
          pour ouvrir la compétition.
        </p>
        <Link className="btn" href="/">Choisir une année</Link>
      </section>
    );

  const clean = names.map((n, i) => n.trim() || `Joueur ${i + 1}`);

  const start = () => {
    const players = party ? clean : [""];
    const pool = isChampions
      ? [
          ...winners.map((w) => song(w.first)),
          ...shuffle(winners.map((w) => song(w.second))).slice(0, size - winners.length),
        ]
      : songsOf(Number(cle));
    const entrants = [...pool].sort((a, b) => b.rank - a.rank).map((s) => s.id);
    const m: Mode = size === 16 ? mode : "express";
    const ownGages = [...new Set(own.split("\n").map((g) => g.trim()).filter(Boolean))];
    update(() => ({ players: party ? clean : [], ownGages }));
    saveTournament({
      key: cle, mode: m, players, draw: makeDraw(entrants, m), phase: "draw", picks: [], matches: [], varUsed: false,
      ...(party && gageOn && { gages: [...GAGES, ...ownGages] }),
    });
    sfx("whistle");
  };

  return (
    <div className="setup">
      <section className="panel">
        {size === 16 ? (
          <fieldset className="options">
            <legend>Format</legend>
            <label>
              <input type="radio" name="mode" checked={mode === "coupe"} onChange={() => setMode("coupe")} />
              <span><b>Coupe du monde</b><small>4 groupes, puis phase finale. 32 matchs.</small></span>
            </label>
            <label>
              <input type="radio" name="mode" checked={mode === "express"} onChange={() => setMode("express")} />
              <span><b>Express</b><small>Élimination directe dès les huitièmes. 16 matchs.</small></span>
            </label>
          </fieldset>
        ) : (
          <p>{winners.length} champions en lice, tableau de {size} à élimination directe.</p>
        )}

        <fieldset className="options">
          <legend>Joueurs</legend>
          <label>
            <input type="radio" name="party" checked={!party} onChange={() => setParty(false)} />
            <span><b>Seul</b><small>Tu décides de tout.</small></span>
          </label>
          <label>
            <input type="radio" name="party" checked={party} onChange={() => setParty(true)} />
            <span><b>Entre amis</b><small>Chacun vote à son tour, la majorité l’emporte.</small></span>
          </label>
        </fieldset>

        {party && (
          <div className="names">
            {names.map((n, i) => (
              <div key={i}>
                <input
                  value={n}
                  maxLength={16}
                  placeholder={`Joueur ${i + 1}`}
                  aria-label={`Prénom du joueur ${i + 1}`}
                  onChange={(e) => setNames(names.map((x, j) => (j === i ? e.target.value : x)))}
                />
                {names.length > 2 && (
                  <button className="link" onClick={() => setNames(names.filter((_, j) => j !== i))}>Retirer</button>
                )}
              </div>
            ))}
            {names.length < MAX_PLAYERS && (
              <button className="link" onClick={() => setNames([...names, ""])}>Ajouter un joueur</button>
            )}
          </div>
        )}
        {party && (
          <div className="options">
            <label>
              <input type="checkbox" checked={gageOn} onChange={(e) => setGageOn(e.target.checked)} />
              <span><b>Un gage pour le dernier</b><small>1 point quand ta chanson gagne, 5 pour le bon pronostic.</small></span>
            </label>
            {gageOn && (
              <div className="field">
                <label htmlFor="own-gages">Vos propres gages, un par ligne</label>
                <textarea
                  id="own-gages" rows={3} maxLength={2000} value={own}
                  placeholder="Exemple : Léa paie les pizzas" onChange={(e) => setOwn(e.target.value)}
                />
              </div>
            )}
          </div>
        )}
        <button className="btn big" onClick={start}>Lancer le tirage au sort</button>
        <p className="help"><Link href="/regles">Comment on joue ?</Link></p>
      </section>

      <section aria-label="Chansons en lice" className="lineup">
        {(isChampions ? winners.map((w) => song(w.first)) : songsOf(Number(cle))).map((s) => (
          <div key={s.id} className="sticker">
            <PlayCover s={s} />
            <b>{s.title}</b>
            <small>{s.artist}</small>
          </div>
        ))}
      </section>
    </div>
  );
}

function Draw({ t }: { t: Tournament }) {
  const pots = t.draw[0].length;
  const total = t.draw.length * pots;
  const [shown, setShown] = useState(0);
  const done = shown >= total;

  useEffect(() => {
    if (done) return;
    const timer = setTimeout(() => {
      sfx("pop");
      setShown((n) => n + 1);
    }, shown === 0 ? 700 : 420);
    return () => clearTimeout(timer);
  }, [shown, done]);

  const latest = shown ? song(t.draw[(shown - 1) % t.draw.length][Math.floor((shown - 1) / t.draw.length)]) : null;

  return (
    <section>
      <div className="draw-head">
        <div className="ball" key={shown} aria-hidden>{latest ? <Cover s={latest} size={120} eager /> : "?"}</div>
        <p aria-live="polite">
          {done
            ? "Le tirage est terminé."
            : `Chapeau ${Math.min(pots, Math.floor(shown / t.draw.length) + 1)}, les boules tournent…`}
        </p>
        {done ? (
          <button className="btn" onClick={() => saveTournament({ ...t, phase: "picks" })}>Faire mon pronostic</button>
        ) : (
          <button className="link" onClick={() => setShown(total)}>Passer l’animation</button>
        )}
      </div>
      <div className={`draw-grid ${pots === 2 ? "pairs" : ""}`}>
        {t.draw.map((ids, g) => (
          <div className="panel tight" key={g}>
            <h2>{pots === 4 ? `Groupe ${GROUP_LETTERS[g]}` : `Match ${g + 1}`}</h2>
            <ul className="plain">
              {ids.map((id, p) => (
                <li key={id} className="slot">
                  {p * t.draw.length + g < shown ? <span className="reveal"><SongLine id={id} year={t.key === "champions"} /></span> : null}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function Picks({ t }: { t: Tournament }) {
  const who = t.players[t.picks.length];
  const pick = (id: number) => {
    const picks = [...t.picks, id];
    const ready = picks.length === t.players.length;
    sfx(ready ? "whistle" : "pop");
    saveTournament({
      ...t, picks, ...(ready && { phase: "play" as const, matches: firstMatches(t.draw, t.mode) }),
    });
  };
  return (
    <section>
      <h2>{who ? `${who}, qui va soulever la coupe ?` : "Qui va soulever la coupe ?"}</h2>
      <p>Ton pronostic est gardé jusqu’à la finale.</p>
      <div className="lineup pickable">
        {t.draw.flat().map((id) => {
          const s = song(id);
          return (
            <button key={id} className="sticker" onClick={() => pick(id)}>
              <Cover s={s} />
              <b>{s.title}</b>
              <small>{s.artist}</small>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function Play({ t }: { t: Tournament }) {
  const m = nextMatch(t);
  if (!m) return null;
  const played = t.matches.filter((x) => x.result).length;
  const total = t.mode === "coupe" ? 32 : t.draw.length * 2;

  const finish = (result: Result) => {
    const next = play(t, result);
    saveTournament(next);
    if (next.phase !== "done") return;
    const p = podium(next)!;
    update((s) => ({
      trophies: [
        {
          key: t.key, ...p, mode: t.mode, date: new Date().toISOString(),
          prophets: t.players.filter((_, i) => t.picks[i] === p.first),
        },
        ...s.trophies,
      ],
    }));
  };

  return (
    <>
      <div className="match-head">
        <h2>{m.group !== undefined ? `Groupe ${GROUP_LETTERS[m.group]}` : ROUND_NAMES[m.round]}</h2>
        <p>Match {played + 1} sur {total}</p>
        <button
          className="btn ghost"
          disabled={!played || t.varUsed}
          onClick={() => { sfx("whistle"); saveTournament(callVar(t)); }}
        >
          {t.varUsed ? "VAR déjà utilisée" : "VAR : rejouer le dernier match"}
        </button>
      </div>
      <progress value={played} max={total} aria-label="Avancement du tournoi" />
      {t.players.length > 1 && <Scores t={t} />}
      <MatchView key={m.id} match={m} players={t.players} first={played % t.players.length} onDone={finish} showYear={t.key === "champions"} />
      <Board t={t} current={m} />
    </>
  );
}
