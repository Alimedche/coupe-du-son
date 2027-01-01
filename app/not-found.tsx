import Link from "next/link";

export default function NotFound() {
  return (
    <section className="panel narrow">
      <h1>Hors-jeu !</h1>
      <p>Cette page n’existe pas. Les tournois vont de 2013 à 2026.</p>
      <Link className="btn" href="/">Voir les tournois</Link>
    </section>
  );
}
