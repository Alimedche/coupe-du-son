export type Round = "G" | "R16" | "QF" | "SF" | "P3" | "F";
export type Mode = "coupe" | "express";

export type Result = {
  sa: number;
  sb: number;
  /** Tirs au but : true = marqué. Uniquement en phase finale sur égalité. */
  pens?: { a: boolean[]; b: boolean[] };
  /** Vote de chaque joueur, dans l'ordre de `players`. */
  votes?: ("a" | "b")[];
};

export type Match = {
  id: string;
  round: Round;
  /** Les matchs créés ensemble partagent le même lot, ce qui permet d'annuler proprement. */
  batch: number;
  group?: number;
  a: number;
  b: number;
  result?: Result;
};

export type Tournament = {
  key: string;
  mode: Mode;
  players: string[];
  /** Tirage : groupes de 4 en mode coupe, affiches de 2 en mode express. */
  draw: number[][];
  phase: "draw" | "picks" | "play" | "done";
  /** Pronostic de chaque joueur (identifiant de chanson). */
  picks: number[];
  matches: Match[];
  varUsed: boolean;
  /** Gages possibles pour le dernier joueur. Absent si l'option est désactivée. */
  gages?: string[];
  /** Gage tiré à la fin du tournoi. */
  gage?: { player: number; text: string; swapped: boolean };
};

export const PICK_BONUS = 5;
/** Années à jouer avant d'ouvrir la Coupe des champions. */
export const MIN_CHAMPIONS = 4;

export type Row = {
  id: number;
  played: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
  pts: number;
};

export const ROUND_NAMES: Record<Round, string> = {
  G: "Phase de groupes",
  R16: "Huitième de finale",
  QF: "Quart de finale",
  SF: "Demi-finale",
  P3: "Match pour la 3e place",
  F: "Finale",
};

export const GROUP_LETTERS = ["A", "B", "C", "D"];

type Rng = () => number;

export function shuffle<T>(list: readonly T[], rng: Rng = Math.random): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Tirage au sort avec chapeaux. `entrants` est trié du plus au moins populaire.
 * Coupe : un titre de chaque chapeau par groupe. Express : chapeau fort contre chapeau faible.
 */
export function makeDraw(entrants: number[], mode: Mode, rng: Rng = Math.random): number[][] {
  if (mode === "coupe") {
    if (entrants.length !== 16) throw new Error("Il faut 16 titres pour la phase de groupes");
    const pots = [0, 1, 2, 3].map((p) => shuffle(entrants.slice(p * 4, p * 4 + 4), rng));
    return [0, 1, 2, 3].map((g) => pots.map((pot) => pot[g]));
  }
  const half = entrants.length / 2;
  const top = shuffle(entrants.slice(0, half), rng);
  const low = shuffle(entrants.slice(half), rng);
  return top.map((id, i) => [id, low[i]]);
}

const ROUND_BY_PAIRS: Record<number, Round> = { 8: "R16", 4: "QF", 2: "SF", 1: "F" };

function knockout(pairs: number[][], batch: number): Match[] {
  const round = ROUND_BY_PAIRS[pairs.length];
  return pairs.map(([a, b], i) => ({ id: `${round}${i + 1}`, round, batch, a, b }));
}

// Trois journées : chaque titre affronte les trois autres de son groupe.
const DAYS = [
  [[0, 1], [2, 3]],
  [[0, 2], [3, 1]],
  [[3, 0], [1, 2]],
];

export function firstMatches(draw: number[][], mode: Mode): Match[] {
  if (mode === "express") return knockout(draw, 0);
  return DAYS.flatMap((day, d) =>
    draw.flatMap((ids, g) =>
      day.map(([x, y], m) => ({
        id: `G${GROUP_LETTERS[g]}${d * 2 + m + 1}`,
        round: "G" as const,
        batch: 0,
        group: g,
        a: ids[x],
        b: ids[y],
      })),
    ),
  );
}

export function winnerOf(m: Match): number | null {
  const r = m.result;
  if (!r) return null;
  if (r.sa !== r.sb) return r.sa > r.sb ? m.a : m.b;
  if (r.pens) {
    const count = (s: boolean[]) => s.filter(Boolean).length;
    return count(r.pens.a) > count(r.pens.b) ? m.a : m.b;
  }
  return null;
}

export function loserOf(m: Match): number | null {
  const w = winnerOf(m);
  return w === null ? null : w === m.a ? m.b : m.a;
}

/** Classement : points, différence, buts marqués, confrontation directe, puis ordre des chapeaux. */
export function standings(ids: number[], matches: Match[]): Row[] {
  const rows = new Map<number, Row>(
    ids.map((id) => [id, { id, played: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }]),
  );
  const mine = matches.filter((m) => m.round === "G" && m.result && rows.has(m.a));
  for (const m of mine) {
    const { sa, sb } = m.result!;
    for (const [id, f, c] of [[m.a, sa, sb], [m.b, sb, sa]]) {
      const r = rows.get(id)!;
      r.played++;
      r.gf += f;
      r.ga += c;
      if (f > c) { r.w++; r.pts += 3; }
      else if (f === c) { r.d++; r.pts += 1; }
      else r.l++;
    }
  }
  const base = (x: Row, y: Row) =>
    y.pts - x.pts || y.gf - y.ga - (x.gf - x.ga) || y.gf - x.gf;
  const list = [...rows.values()];
  // La confrontation directe n'est pas transitive à trois : on ne l'applique qu'à deux ex æquo.
  return list.sort((x, y) => {
    const diff = base(x, y);
    if (diff) return diff;
    if (list.filter((r) => base(r, x) === 0).length === 2) {
      const duel = mine.find((m) => (m.a === x.id && m.b === y.id) || (m.a === y.id && m.b === x.id));
      const w = duel ? winnerOf(duel) : null;
      if (w !== null) return w === x.id ? -1 : 1;
    }
    return ids.indexOf(x.id) - ids.indexOf(y.id);
  });
}

export const nextMatch = (t: Tournament) => t.matches.find((m) => !m.result);

/** Enregistre un résultat, et crée le tour suivant si le tour en cours est terminé. */
export function play(t: Tournament, result: Result): Tournament {
  const current = nextMatch(t);
  if (!current) return t;
  if (current.round !== "G" && result.sa === result.sb && !result.pens)
    throw new Error("Pas de match nul en phase finale");

  const matches = t.matches.map((m) => (m === current ? { ...m, result } : m));
  if (matches.some((m) => !m.result)) return { ...t, matches };

  const batch = current.batch + 1;
  const last = matches.filter((m) => m.batch === current.batch);
  let next: Match[];
  if (current.round === "G") {
    const top = t.draw.map((ids) => standings(ids, matches).map((r) => r.id));
    next = knockout(
      [[top[0][0], top[1][1]], [top[2][0], top[3][1]], [top[1][0], top[0][1]], [top[3][0], top[2][1]]],
      batch,
    );
  } else if (current.round === "F") {
    return { ...t, matches, phase: "done" };
  } else {
    const w = last.map((m) => winnerOf(m)!);
    next = knockout(Array.from({ length: w.length / 2 }, (_, i) => [w[2 * i], w[2 * i + 1]]), batch);
    if (current.round === "SF")
      next.unshift({ id: "P3", round: "P3", batch, a: loserOf(last[0])!, b: loserOf(last[1])! });
  }
  return { ...t, matches: [...matches, ...next] };
}

/** VAR : annule le dernier match joué (une seule fois par tournoi). */
export function callVar(t: Tournament): Tournament {
  const played = t.matches.filter((m) => m.result);
  const last = played.at(-1);
  if (!last || t.varUsed || t.phase !== "play") return t;
  return {
    ...t,
    varUsed: true,
    matches: t.matches
      .filter((m) => m.batch <= last.batch)
      .map((m) => (m.id === last.id ? { ...m, result: undefined } : m)),
  };
}

export function podium(t: Tournament) {
  const final = t.matches.find((m) => m.round === "F");
  const third = t.matches.find((m) => m.round === "P3");
  if (!final || winnerOf(final) === null) return null;
  return { first: winnerOf(final)!, second: loserOf(final)!, third: third ? winnerOf(third) : null };
}

/** Points des joueurs : 1 par match où leur chanson gagne, plus un bonus pour le bon pronostic. */
export function playerScores(t: Tournament): number[] {
  const champion = podium(t)?.first;
  return t.players.map((_, i) => {
    const wins = t.matches.filter((m) => {
      const v = m.result?.votes?.[i];
      return v !== undefined && winnerOf(m) === m[v];
    }).length;
    return wins + (champion !== undefined && t.picks[i] === champion ? PICK_BONUS : 0);
  });
}

/** Joueurs à la dernière place (plusieurs en cas d'égalité). */
export function lastPlayers(t: Tournament): number[] {
  const scores = playerScores(t);
  const min = Math.min(...scores);
  return scores.flatMap((s, i) => (s === min ? [i] : []));
}

/** Séance de tirs au but : 5 tirs chacun, arrêt dès que c'est plié, puis mort subite. */
export function shootout(rng: Rng = Math.random): { a: boolean[]; b: boolean[] } {
  const a: boolean[] = [];
  const b: boolean[] = [];
  const goals = (s: boolean[]) => s.filter(Boolean).length;
  const decided = () => {
    const gap = goals(a) - goals(b);
    if (a.length <= 5 && b.length <= 5) return gap > 5 - b.length || -gap > 5 - a.length;
    return a.length === b.length && gap !== 0;
  };
  while (true) {
    a.push(rng() < 0.75);
    if (decided()) return { a, b };
    b.push(rng() < 0.75);
    if (decided()) return { a, b };
  }
}

/** Plus petit tableau (4, 8 ou 16) qui contient tous les champions. */
export const bracketSize = (champions: number) => (champions <= 4 ? 4 : champions <= 8 ? 8 : 16);
