import type { Metadata, Viewport } from "next";
import { Dela_Gothic_One, Familjen_Grotesk } from "next/font/google";
import { Header } from "@/components/Header";
import "./globals.css";

const display = Dela_Gothic_One({ weight: "400", subsets: ["latin", "latin-ext"], variable: "--font-display" });
const body = Familjen_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font-body" });

export const metadata: Metadata = {
  title: { default: "La Coupe du Son", template: "%s | La Coupe du Son" },
  description:
    "Le tournoi des chansons françaises, de 2013 à 2026. Tirage au sort, phase de groupes, finale : à toi de sacrer le tube de chaque année.",
};

export const viewport: Viewport = { themeColor: "#1a2fc4" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${display.variable} ${body.variable}`}>
      <body>
        <Header />
        <main>{children}</main>
        <footer className="footer">Extraits et pochettes fournis par Deezer.</footer>
      </body>
    </html>
  );
}
