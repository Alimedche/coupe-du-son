import { songExists } from "@/lib/songs";

/** Renvoie un lien d'extrait frais (30 s). L'API Deezer n'autorise pas les appels directs du navigateur. */
export async function GET(_req: Request, { params }: RouteContext<"/api/extrait/[id]">) {
  const id = Number((await params).id);
  // Seules les chansons du catalogue sont servies, pas n'importe quel titre Deezer.
  if (!songExists(id)) return Response.json({ error: "Chanson inconnue" }, { status: 404 });
  try {
    const res = await fetch(`https://api.deezer.com/track/${id}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    const { preview } = (await res.json()) as { preview?: string };
    if (!preview) return Response.json({ error: "Extrait indisponible" }, { status: 502 });
    return Response.json({ preview }, { headers: { "Cache-Control": "private, max-age=300" } });
  } catch {
    return Response.json({ error: "Deezer ne répond pas" }, { status: 502 });
  }
}
