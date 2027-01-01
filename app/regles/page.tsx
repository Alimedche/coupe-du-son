import type { Metadata } from "next";
import Link from "next/link";
import { MIN_CHAMPIONS, PICK_BONUS } from "@/lib/tournament";

export const metadata: Metadata = { title: "Règles du jeu" };

export default function Page() {
  return (
    <article className="rules">
      <h1 className="page-title">Règles du jeu</h1>
      <p className="intro">
        16 chansons, des matchs à deux, et c’est toi qui votes. Celle qui gagne la finale devient la
        chanson de l’année.
      </p>

      <section className="panel">
        <h2>Le déroulé</h2>
        <ol>
          <li><b>Choisis une année</b>, puis le format et les joueurs.</li>
          <li><b>Regarde le tirage au sort</b> répartir les chansons.</li>
          <li><b>Fais ton pronostic</b> : quelle chanson va gagner ?</li>
          <li><b>Vote à chaque match.</b> Clique sur une pochette pour écouter l’extrait avant de choisir.</li>
          <li><b>Sacre le champion</b>, qui entre dans ton palmarès.</li>
        </ol>
      </section>

      <section className="panel">
        <h2>Les deux formats</h2>
        <dl>
          <dt>Coupe du monde, 32 matchs</dt>
          <dd>
            4 groupes de 4 chansons. Une victoire vaut 3 points, un nul 1 point. Les 2 premières de
            chaque groupe vont en quarts de finale.
          </dd>
          <dt>Express, 16 matchs</dt>
          <dd>Pas de groupes : la chanson qui perd est éliminée, dès les huitièmes.</dd>
        </dl>
      </section>

      <section className="panel">
        <h2>Voter seul</h2>
        <dl>
          <dt>Gagne 2-1</dt>
          <dd>Tu préfères un peu cette chanson.</dd>
          <dt>Écrase 3-0</dt>
          <dd>Tu la préfères largement.</dd>
          <dt>Match nul 1-1</dt>
          <dd>Tu n’arrives pas à choisir. Possible seulement dans les groupes.</dd>
        </dl>
        <p>
          Dans les deux premiers cas, ta chanson gagne. Le score sert à départager deux chansons qui
          ont le même nombre de points dans un groupe : celle qui a gagné plus largement passe devant.
        </p>
      </section>

      <section className="panel">
        <h2>Jouer entre amis</h2>
        <p>De 2 à 6 joueurs, sur le même écran. Chacun vote à son tour et la majorité l’emporte.</p>
        <dl>
          <dt>1 point</dt>
          <dd>à chaque match gagné par la chanson que tu as choisie.</dd>
          <dt>{PICK_BONUS} points</dt>
          <dd>si tu avais pronostiqué le bon champion.</dd>
          <dt>Le gage</dt>
          <dd>
            Le dernier du classement tire un gage au sort, et peut en changer une fois. En cas
            d’égalité, le sort désigne le perdant.
          </dd>
        </dl>
      </section>

      <section className="panel">
        <h2>Les coups spéciaux</h2>
        <dl>
          <dt>Tirs au but</dt>
          <dd>En phase finale, il faut un vainqueur. Si tu hésites ou si les votes sont à égalité, le hasard décide.</dd>
          <dt>VAR</dt>
          <dd>Tu regrettes un vote ? Rejoue le dernier match, une seule fois par tournoi.</dd>
          <dt>Coupe des champions</dt>
          <dd>Après {MIN_CHAMPIONS} années jouées, les chansons gagnantes s’affrontent entre elles.</dd>
        </dl>
      </section>

      <section className="panel">
        <h2>Le blind test</h2>
        <p>
          10 extraits, 15 secondes pour trouver chaque titre. Plus tu réponds vite, plus tu marques,
          et les bonnes réponses d’affilée rapportent un bonus.
        </p>
      </section>

      <Link className="btn big" href="/">Choisir une année</Link>
    </article>
  );
}
