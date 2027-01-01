"use client";

import { useCallback, useEffect, useState } from "react";
import { playSong, preload, stop, usePlayer } from "@/lib/player";
import { artistLine, song, SONGS, songsOf, YEARS } from "@/lib/songs";
import { sfx } from "@/lib/sfx";
import { update, useSave } from "@/lib/store";
import { shuffle } from "@/lib/tournament";
import { Cover } from "./SongBits";

const QUESTIONS = 10;
const SECONDS = 15;

type Question = { answer: number; choices: number[] };

function makeQuiz(year: number | null): Question[] {
  const pool = year ? songsOf(year) : SONGS;
  return shuffle(pool).slice(0, QUESTIONS).map((s) => {
    // Les mauvaises réponses viennent de la même année, sinon c'est trop facile.
    const others = shuffle(songsOf(s.year).filter((o) => o.id !== s.id)).slice(0, 3);
    return { answer: s.id, choices: shuffle([s, ...others]).map((o) => o.id) };
  });
}

export function BlindTest() {
  const { blindBest } = useSave();
  const player = usePlayer();
  const [year, setYear] = useState<number | null>(null);
  const [quiz, setQuiz] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | "timeout" | "skip" | null>(null);
  const [left, setLeft] = useState(SECONDS);
  const [score, setScore] = useState(0);
  const [hits, setHits] = useState(0);
  const [streak, setStreak] = useState(0);

  const q = quiz[index];
  const over = quiz.length > 0 && !q;
  const playing = !!q && player.id === q.answer && !player.loading;
  const failed = !!q && player.error === q.answer;

  const begin = () => {
    const next = makeQuiz(year);
    setQuiz(next);
    setIndex(0);
    setScore(0);
    setHits(0);
    setStreak(0);
    setPicked(null);
    setLeft(SECONDS);
    void playSong(next[0].answer);
    preload([next[1].answer]);
  };

  const answer = useCallback((choice: number | "timeout") => {
    if (!q || picked !== null) return;
    setPicked(choice);
    if (choice === q.answer) {
      setScore((s) => s + 100 + Math.round(left * 10) + streak * 20);
      setHits((h) => h + 1);
      setStreak((s) => s + 1);
      sfx("goal");
    } else {
      setStreak(0);
      sfx("miss");
    }
  }, [q, picked, left, streak]);

  // Le chrono ne tourne que lorsque la musique joue vraiment.
  useEffect(() => {
    if (!playing || picked !== null) return;
    const timer = setTimeout(() => {
      if (left <= 0.1) answer("timeout");
      else setLeft(left - 0.1);
    }, 100);
    return () => clearTimeout(timer);
  }, [playing, picked, left, answer]);

  const next = () => {
    const i = index + 1;
    setIndex(i);
    setPicked(null);
    setLeft(SECONDS);
    if (i < quiz.length) {
      void playSong(quiz[i].answer);
      if (quiz[i + 1]) preload([quiz[i + 1].answer]);
    } else {
      stop();
      sfx("win");
      update((s) => ({ blindBest: Math.max(s.blindBest, score) }));
    }
  };

  if (!quiz.length || over)
    return (
      <section className="panel narrow">
        <h1>{over ? `${score} points` : "Blind test"}</h1>
        {over ? (
          <p>{hits} bonnes réponses sur {quiz.length}. {hits >= 8 ? "Oreille d’or !" : hits >= 5 ? "Solide, il reste de la marge." : "Retour à l’entraînement !"}</p>
        ) : (
          <p>10 extraits, 15 secondes chacun. Plus tu réponds vite, plus tu marques. Les séries rapportent un bonus.</p>
        )}
        {blindBest > 0 && <p>Ton record : <b>{blindBest} points</b></p>}
        <label className="field">
          Année
          <select value={year ?? ""} onChange={(e) => setYear(e.target.value ? Number(e.target.value) : null)}>
            <option value="">Toutes, de 2013 à 2026</option>
            {[...YEARS].reverse().map((y) => <option key={y}>{y}</option>)}
          </select>
        </label>
        <button className="btn big" onClick={begin}>{over ? "Rejouer" : "Lancer la musique"}</button>
      </section>
    );

  const s = song(q.answer);
  return (
    <section className="panel narrow quiz">
      <div className="match-head">
        <h1>Extrait {index + 1} sur {quiz.length}</h1>
        <p>{score} points{streak > 1 ? `, série de ${streak}` : ""}</p>
      </div>
      <progress value={left} max={SECONDS} aria-label="Temps restant" />
      <div className="mystery">
        {picked !== null ? <Cover s={s} eager /> : <div className={`vinyl ${playing ? "spin" : ""}`} aria-hidden />}
        <p aria-live="polite">
          {picked === null
            ? failed ? "Cet extrait ne se charge pas." : playing ? "C’est quoi ce titre ?" : "Chargement de l’extrait…"
            : picked === q.answer ? "But !" : picked === "timeout" ? "Temps écoulé !" : picked === "skip" ? "Extrait passé." : "À côté !"}
          {picked !== null && <b>{s.title}, {artistLine(s)} ({s.year})</b>}
        </p>
      </div>
      <div className="choices">
        {q.choices.map((id) => (
          <button
            key={id}
            disabled={picked !== null || !playing}
            className={picked === null ? "" : id === q.answer ? "good" : id === picked ? "bad" : ""}
            onClick={() => answer(id)}
          >
            <b>{song(id).title}</b>
            <small>{song(id).artist}</small>
          </button>
        ))}
      </div>
      {picked !== null && <button className="btn" autoFocus onClick={next}>{index + 1 < quiz.length ? "Extrait suivant" : "Voir mon score"}</button>}
      {failed && picked === null && (
        <div className="actions">
          <button className="btn" onClick={() => void playSong(q.answer)}>Réessayer</button>
          <button className="btn ghost" onClick={() => setPicked("skip")}>Passer</button>
        </div>
      )}
    </section>
  );
}
