"use client";

import { song } from "@/lib/songs";
import { GROUP_LETTERS, standings, winnerOf, type Match, type Round, type Tournament } from "@/lib/tournament";
import { Cover } from "./SongBits";

const COLUMNS: { round: Round; label: string; size: number }[] = [
  { round: "R16", label: "Huitièmes", size: 8 },
  { round: "QF", label: "Quarts", size: 4 },
  { round: "SF", label: "Demies", size: 2 },
  { round: "F", label: "Finale", size: 1 },
];

export function Board({ t, current }: { t: Tournament; current?: Match }) {
  const inGroups = t.mode === "coupe";
  const groupsOver = t.matches.some((m) => m.round === "QF");
  const groups = inGroups && <Groups key="g" t={t} current={current} />;
  const bracket = <Bracket key="b" t={t} current={current} />;
  return <div className="board">{groupsOver ? [bracket, groups] : [groups, bracket]}</div>;
}

function Groups({ t, current }: { t: Tournament; current?: Match }) {
  return (
    <section>
      <h2>Les groupes</h2>
      <div className="groups">
        {t.draw.map((ids, g) => (
          <div className={`panel tight ${current?.group === g ? "live" : ""}`} key={g}>
            <table>
              <caption>Groupe {GROUP_LETTERS[g]}</caption>
              <thead>
                <tr>
                  <th scope="col">Titre</th>
                  <th scope="col"><abbr title="Matchs joués">J</abbr></th>
                  <th scope="col"><abbr title="Différence de buts">Diff</abbr></th>
                  <th scope="col"><abbr title="Points">Pts</abbr></th>
                </tr>
              </thead>
              <tbody>
                {standings(ids, t.matches).map((r, i) => (
                  <tr key={r.id} className={i < 2 ? "qualified" : ""}>
                    <th scope="row"><span>{song(r.id).title}</span></th>
                    <td>{r.played}</td>
                    <td>{r.gf - r.ga > 0 ? "+" : ""}{r.gf - r.ga}</td>
                    <td><b>{r.pts}</b></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </section>
  );
}

function Bracket({ t, current }: { t: Tournament; current?: Match }) {
  const first = t.mode === "coupe" ? 4 : t.draw.length;
  const third = t.matches.find((m) => m.round === "P3");
  return (
    <section>
      <h2>La phase finale</h2>
      <div className="bracket" tabIndex={0} role="group" aria-label="Tableau de la phase finale">
        {COLUMNS.filter((c) => c.size <= first).map((c) => {
          const list = t.matches.filter((m) => m.round === c.round);
          return (
            <div className="round" key={c.round}>
              <h3>{c.label}</h3>
              <div className="ties">
                {Array.from({ length: c.size }, (_, i) => <Tie key={i} m={list[i]} live={!!list[i] && list[i].id === current?.id} />)}
              </div>
            </div>
          );
        })}
        {third && (
          <div className="round">
            <h3>3e place</h3>
            <div className="ties"><Tie m={third} live={third.id === current?.id} /></div>
          </div>
        )}
      </div>
    </section>
  );
}

function Tie({ m, live }: { m?: Match; live: boolean }) {
  const w = m ? winnerOf(m) : null;
  const pens = m?.result?.pens;
  const row = (id?: number, score?: number, p?: boolean[]) => (
    <div className={`tie-row ${id && w === id ? "w" : id && w !== null ? "l" : ""}`}>
      {id ? <><Cover s={song(id)} size={120} /><span>{song(id).title}</span></> : <span className="tbd">À venir</span>}
      {score !== undefined && <b>{score}{p ? ` (${p.filter(Boolean).length})` : ""}</b>}
    </div>
  );
  return (
    <div className={`tie ${live ? "live" : ""}`}>
      {row(m?.a, m?.result?.sa, pens?.a)}
      {row(m?.b, m?.result?.sb, pens?.b)}
    </div>
  );
}
