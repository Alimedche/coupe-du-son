import assert from "node:assert/strict";
import { test } from "node:test";
import { bracketSize, callVar, firstMatches, lastPlayers, makeDraw, playerScores, nextMatch, play, podium, shootout, standings, type Mode, type Tournament } from "./tournament.ts";

const ids = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const start = (n: number, mode: Mode): Tournament => {
  const draw = makeDraw(ids(n), mode);
  return { key: "x", mode, players: [""], draw, phase: "play", picks: [], matches: firstMatches(draw, mode), varUsed: false };
};
/** Le plus petit numéro gagne toujours. */
const best = (t: Tournament) => {
  const m = nextMatch(t)!;
  return play(t, m.a < m.b ? { sa: 2, sb: 1 } : { sa: 1, sb: 2 });
};
const finish = (t: Tournament) => { while (t.phase === "play") t = best(t); return t; };

test("coupe : 32 matchs, le meilleur gagne, un titre de chaque chapeau par groupe", () => {
  for (let i = 0; i < 200; i++) {
    const t = start(16, "coupe");
    for (const g of t.draw) assert.deepEqual(g.map((x) => Math.ceil(x / 4)), [1, 2, 3, 4]);
    const end = finish(t);
    assert.equal(end.matches.length, 32);
    assert.equal(podium(end)!.first, 1);
    const pairs = end.matches.filter((m) => m.round === "G").map((m) => [m.a, m.b].sort((a, b) => a - b).join());
    assert.equal(new Set(pairs).size, 24);
  }
});

test("express : 4, 8 et 16 titres", () => {
  for (const [n, count] of [[4, 4], [8, 8], [16, 16]]) {
    const end = finish(start(n, "express"));
    assert.equal(end.matches.length, count);
    assert.equal(podium(end)!.first, 1);
    assert.notEqual(podium(end)!.third, null);
  }
});

test("match nul interdit en phase finale", () => {
  assert.throws(() => play(start(4, "express"), { sa: 1, sb: 1 }));
});

test("VAR : annule le dernier match, y compris à la frontière de deux tours, une seule fois", () => {
  let t = start(16, "coupe");
  for (let i = 0; i < 24; i++) t = best(t);
  assert.equal(nextMatch(t)!.round, "QF");
  const back = callVar(t);
  assert.equal(back.matches.length, 24);
  assert.equal(back.matches.filter((m) => m.result).length, 23);
  assert.equal(callVar(back), back);
  assert.equal(podium(finish(back))!.first, 1);
});

test("classement : confrontation directe entre deux ex æquo", () => {
  const m = (a: number, b: number, sa: number, sb: number) => ({ id: `${a}${b}`, round: "G" as const, batch: 0, group: 0, a, b, result: { sa, sb } });
  const rows = standings([1, 2, 3, 4], [m(1, 2, 1, 2), m(3, 4, 1, 1), m(1, 3, 2, 1), m(4, 2, 2, 1), m(4, 1, 1, 2), m(2, 3, 2, 1)]);
  assert.deepEqual([rows[0].id, rows[1].id], [2, 1]);
  assert.equal(rows[0].pts, rows[1].pts);
});

test("tirs au but : toujours un vainqueur, sans tir inutile", () => {
  const n = (s: boolean[]) => s.filter(Boolean).length;
  for (let i = 0; i < 5000; i++) {
    const { a, b } = shootout();
    assert.notEqual(n(a), n(b));
    assert.ok(a.length - b.length === 0 || a.length - b.length === 1);
    if (a.length > 5) assert.equal(a.length, b.length);
  }
});

test("score des joueurs : votes gagnants, bonus du pronostic, égalité, VAR", () => {
  let t: Tournament = { ...start(4, "express"), players: ["Léa", "Sam", "Max"], picks: [1, 2, 2] };
  // Léa vote toujours pour le futur vainqueur, Sam et Max toujours pour l'autre.
  const turn = () => {
    const m = nextMatch(t)!;
    const good = m.a < m.b ? "a" : "b";
    const bad = good === "a" ? "b" : "a";
    t = play(t, { ...(good === "a" ? { sa: 2, sb: 1 } : { sa: 1, sb: 2 }), votes: [good, bad, bad] });
  };
  turn();
  assert.deepEqual(playerScores(t), [1, 0, 0]);
  assert.deepEqual(playerScores(callVar(t)), [0, 0, 0]);
  while (t.phase === "play") turn();
  assert.deepEqual(playerScores(t), [4 + 5, 0, 0]);
  assert.deepEqual(lastPlayers(t), [1, 2]);
});

test("taille du tableau des champions", () => {
  assert.deepEqual([4, 5, 8, 9, 14].map(bracketSize), [4, 8, 8, 16, 16]);
});
