# La Coupe du Son

Le tournoi des chansons françaises, de 2013 à 2026 : 16 titres par an, un tirage au sort, une finale.

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # règles du tournoi
npm run build && npm start
```

## Où se trouve quoi

- `data/songs.json` : les 224 chansons. Pour remplacer un titre, change `id`, `title`, `artist`, `feat`, `cover` (`md5_image` de l'album) et `rank`, visibles sur `https://api.deezer.com/track/<id>`. Garde 16 titres par année.
- `lib/tournament.ts` : tirage, groupes, classement, phase finale, tirs au but, VAR.
- `lib/store.ts` : sauvegarde dans le navigateur (`localStorage`).
- `app/api/extrait/[id]` : récupère un lien d'extrait Deezer frais, car ces liens expirent.

`vercel.json` fait tourner le serveur à Paris : depuis les États-Unis, Deezer ne fournit pas certains extraits.

Les extraits demandent une connexion internet. Avant une mise en ligne publique, vérifie les conditions d'utilisation de l'API Deezer.
