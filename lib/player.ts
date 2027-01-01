"use client";

import { useSyncExternalStore } from "react";

type State = { id: number | null; loading: boolean; error: number | null };

let audio: HTMLAudioElement | null = null;
let state: State = { id: null, loading: false, error: null };
const IDLE: State = state;
const listeners = new Set<() => void>();
// Les liens d'extraits Deezer sont signés et expirent vite : on ne les garde que quelques minutes.
const TTL = 8 * 60_000;
const urls = new Map<number, { url: Promise<string>; at: number }>();
const resolved = new Map<number, { url: string; at: number }>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

function fetchUrl(id: number): Promise<string> {
  const hit = urls.get(id);
  if (hit && Date.now() - hit.at < TTL) return hit.url;
  const at = Date.now();
  const url = fetch(`/api/extrait/${id}`).then(async (r) => {
    if (!r.ok) throw new Error("Extrait indisponible");
    const { preview } = (await r.json()) as { preview: string };
    resolved.set(id, { url: preview, at });
    return preview;
  });
  url.catch(() => urls.delete(id));
  urls.set(id, { url, at });
  return url;
}

/** Prépare les extraits pour que la lecture parte dès le clic. */
export const preload = (ids: number[]) => ids.forEach((id) => void fetchUrl(id).catch(() => {}));

export function stop() {
  audio?.pause();
  set({ id: null, loading: false });
}

export async function playSong(id: number) {
  if (!audio) {
    audio = new Audio();
    audio.volume = 0.8;
    audio.addEventListener("ended", stop);
  }
  const el = audio;
  el.pause();
  set({ id, loading: true, error: null });
  try {
    const hit = resolved.get(id);
    const url = hit && Date.now() - hit.at < TTL ? hit.url : await fetchUrl(id);
    if (state.id !== id) return;
    el.src = url;
    await el.play();
    if (state.id === id) set({ loading: false });
  } catch {
    // Une lecture remplacée par une autre échoue aussi : on ne signale que la lecture courante.
    if (state.id === id) set({ id: null, loading: false, error: id });
  }
}

export const toggleSong = (id: number) => (state.id === id ? stop() : void playSong(id));

export const usePlayer = () =>
  useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => state,
    () => IDLE,
  );
