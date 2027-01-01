"use client";

import { useSyncExternalStore } from "react";
import { song, songExists } from "./songs";
import type { Mode, Tournament } from "./tournament";

export type Trophy = {
  key: string;
  first: number;
  second: number;
  third: number | null;
  mode: Mode;
  date: string;
  /** Joueurs ayant trouvé le bon champion avant le coup d'envoi. */
  prophets: string[];
};

export type Save = {
  ready: boolean;
  current: Record<string, Tournament>;
  /** Le plus récent en premier. */
  trophies: Trophy[];
  players: string[];
  /** Gages écrits par les joueurs. */
  ownGages: string[];
  blindBest: number;
  muted: boolean;
};

const KEY = "coupe-du-son-v1";
const EMPTY: Save = { ready: false, current: {}, trophies: [], players: [], ownGages: [], blindBest: 0, muted: false };

let cache: Save | null = null;
const listeners = new Set<() => void>();

/** La chanson est-elle toujours au catalogue, et toujours dans l'année de ce tournoi ? */
const belongs = (key: string, id: number) =>
  songExists(id) && (key === "champions" || song(id).year === Number(key));

const validTournament = (t: Tournament) =>
  Array.isArray(t?.draw) && Array.isArray(t.matches) && t.draw.flat().every((id) => belongs(t.key, id));

function load(): Save {
  try {
    const raw = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") } as Save;
    return {
      ...raw,
      ready: true,
      // Une chanson retirée ou changée d'année ne doit pas casser une ancienne sauvegarde.
      trophies: raw.trophies.filter((t) => belongs(t.key, t.first) && belongs(t.key, t.second)),
      current: Object.fromEntries(Object.entries(raw.current).filter(([, t]) => validTournament(t))),
    };
  } catch {
    return { ...EMPTY, ready: true };
  }
}

const snapshot = () => (cache ??= load());

function subscribe(fn: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) {
      cache = null;
      fn();
    }
  };
  listeners.add(fn);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

export function update(fn: (s: Save) => Partial<Save>) {
  const s = snapshot();
  cache = { ...s, ...fn(s) };
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // Stockage plein ou bloqué : la partie continue en mémoire.
  }
  listeners.forEach((l) => l());
}

export const getSave = snapshot;
export const useSave = () => useSyncExternalStore(subscribe, snapshot, () => EMPTY);

export const saveTournament = (t: Tournament) =>
  update((s) => ({ current: { ...s.current, [t.key]: t } }));

export const dropTournament = (key: string) =>
  update((s) => ({ current: Object.fromEntries(Object.entries(s.current).filter(([k]) => k !== key)) }));

/** Dernier champion couronné pour chaque année. */
export function championsByYear(trophies: Trophy[]): Map<string, Trophy> {
  const map = new Map<string, Trophy>();
  for (const t of trophies) if (!map.has(t.key)) map.set(t.key, t);
  return map;
}
