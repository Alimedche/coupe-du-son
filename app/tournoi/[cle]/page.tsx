import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TournamentGame } from "@/components/TournamentGame";
import { YEARS } from "@/lib/songs";

const KEYS = [...YEARS.map(String), "champions"];

export const dynamicParams = false;
export const generateStaticParams = () => KEYS.map((cle) => ({ cle }));

export async function generateMetadata({ params }: PageProps<"/tournoi/[cle]">): Promise<Metadata> {
  const { cle } = await params;
  return { title: cle === "champions" ? "Coupe des champions" : `Tournoi ${cle}` };
}

export default async function Page({ params }: PageProps<"/tournoi/[cle]">) {
  const { cle } = await params;
  if (!KEYS.includes(cle)) notFound();
  return <TournamentGame key={cle} cle={cle} />;
}
