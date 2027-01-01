/**
 * Liens d'extraits Deezer, partagés entre tous les visiteurs.
 * Deezer limite le nombre d'appels par serveur : sans ce cache, une affluence couperait le son.
 * Un lien vit 15 min : 5 min de cache ici + 8 min dans le navigateur restent en dessous.
 */
const SHARE_MS = 5 * 60_000;
const RETRIES = 3;
/** Deezer accepte 50 appels toutes les 5 s : on les espace pour rester en dessous. */
const GAP_MS = 115;
let nextSlot = 0;

function turn(): Promise<void> {
  const at = Math.max(Date.now(), nextSlot);
  nextSlot = at + GAP_MS;
  return new Promise((r) => setTimeout(r, at - Date.now()));
}

type Entry = { preview: string; until: number };
const cache = new Map<number, Entry>();
const pending = new Map<number, Promise<Entry | null>>();

async function load(id: number): Promise<Entry | null> {
  for (let i = 0; i < RETRIES; i++) {
    if (i) await new Promise((r) => setTimeout(r, 800 * i + Math.random() * 600));
    await turn();
    try {
      const res = await fetch(`https://api.deezer.com/track/${id}`, {
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      });
      const data = (await res.json()) as { preview?: string; error?: unknown };
      if (data.preview) {
        const entry = { preview: data.preview, until: Date.now() + SHARE_MS };
        cache.set(id, entry);
        return entry;
      }
      // Titre trouvé mais sans extrait : réessayer n'y changera rien.
      if (!data.error) return null;
    } catch {
      // Réseau ou délai dépassé : on retente.
    }
  }
  return null;
}

export function getPreview(id: number): Promise<Entry | null> {
  const hit = cache.get(id);
  if (hit && hit.until > Date.now()) return Promise.resolve(hit);
  const running = pending.get(id);
  if (running) return running;
  const p = load(id).finally(() => pending.delete(id));
  pending.set(id, p);
  return p;
}
