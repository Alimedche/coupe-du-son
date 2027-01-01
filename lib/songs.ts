import data from "@/data/songs.json";

export type Song = {
  /** Identifiant du titre chez Deezer */
  id: number;
  year: number;
  title: string;
  artist: string;
  feat: string[];
  cover: string;
  /** Popularité Deezer, sert à composer les chapeaux du tirage */
  rank: number;
};

export const SONGS = data as Song[];
export const YEARS = [...new Set(SONGS.map((s) => s.year))].sort((a, b) => a - b);

const byId = new Map(SONGS.map((s) => [s.id, s]));

export function song(id: number): Song {
  const s = byId.get(id);
  if (!s) throw new Error(`Chanson inconnue : ${id}`);
  return s;
}

export const songExists = (id: number) => byId.has(id);
export const songsOf = (year: number) => SONGS.filter((s) => s.year === year);
export const coverUrl = (s: Song, size: 120 | 250 | 500 = 250) =>
  `https://cdn-images.dzcdn.net/images/cover/${s.cover}/${size}x${size}-000000-80-0-0.jpg`;
export const artistLine = (s: Song) =>
  s.feat.length ? `${s.artist} feat. ${s.feat.join(", ")}` : s.artist;
