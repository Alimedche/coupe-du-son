"use client";

import Image from "next/image";
import { toggleSong, usePlayer } from "@/lib/player";
import { artistLine, coverUrl, song, type Song } from "@/lib/songs";

export function Cover({ s, size = 250, eager }: { s: Song; size?: 120 | 250 | 500; eager?: boolean }) {
  return (
    <Image className="cover" src={coverUrl(s, size)} alt="" width={size} height={size} loading={eager ? "eager" : "lazy"} />
  );
}

/** Pochette cliquable qui lance l'extrait. */
export function PlayCover({ s, size = 250 }: { s: Song; size?: 120 | 250 | 500 }) {
  const { id, loading, error } = usePlayer();
  const on = id === s.id;
  return (
    <button
      className={`play-cover ${on ? "on" : ""}`}
      onClick={() => toggleSong(s.id)}
      aria-label={`${on ? "Arrêter" : "Écouter"} ${s.title}, ${s.artist}`}
    >
      <Cover s={s} size={size} eager />
      <span className={`play-icon ${on ? "pause" : ""} ${on && loading ? "loading" : ""}`} aria-hidden />
      {error === s.id && <span className="play-error" role="status">Extrait indisponible</span>}
    </button>
  );
}

export function SongLine({ id, year }: { id: number; year?: boolean }) {
  const s = song(id);
  return (
    <span className="song-line">
      <Cover s={s} size={120} />
      <span>
        <b>{s.title}</b>
        <small>{artistLine(s)}{year ? `, ${s.year}` : ""}</small>
      </span>
    </span>
  );
}
