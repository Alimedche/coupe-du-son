import { getPreview } from "@/lib/preview";
import { songExists } from "@/lib/songs";

const fail = (error: string, status: number) =>
  Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

/** Renvoie un lien d'extrait (30 s). L'API Deezer n'autorise pas les appels directs du navigateur. */
export async function GET(_req: Request, { params }: RouteContext<"/api/extrait/[id]">) {
  const id = Number((await params).id);
  // Seules les chansons du catalogue sont servies, pas n'importe quel titre Deezer.
  if (!songExists(id)) return fail("Chanson inconnue", 404);
  const entry = await getPreview(id);
  if (!entry) return fail("Extrait indisponible", 502);
  // Le CDN garde la réponse jusqu'à la même échéance que le serveur, le navigateur ne la garde pas.
  const left = Math.max(0, Math.floor((entry.until - Date.now()) / 1000));
  return Response.json(
    { preview: entry.preview },
    { headers: { "Cache-Control": `public, max-age=0, s-maxage=${left}` } },
  );
}
