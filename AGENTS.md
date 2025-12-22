Favorite Things Generator – Agent Notes

- What this is: Full-stack app for running a “5 Favorite Things” gift exchange. Users create a game, enter participant names (min 6), and view assignments in cards or list view.
- Stack: Express + TypeScript server; React + Vite + Tailwind + shadcn/ui on the client; TanStack Query + Wouter for data/routing; Zod for validation; Framer Motion + canvas-confetti for flair. Aliases: `@`→`client/src`, `@shared`→`shared`, `@assets`→`attached_assets`.

Runbook
- Dev: `npm install` then `npm run dev` (starts Express and Vite middleware on port 5000). Client served via Vite dev middleware in `server/vite.ts`.
- Build: `npm run build` (runs `script/build.ts`: Vite outputs to `dist/public`, esbuild bundles server to `dist/index.cjs` with most deps externalized).
- Prod start: `npm start` (serves `dist/public` via `server/static.ts` and Express API). Type check: `npm run check`.

Backend shape
- Entry: `server/index.ts` sets JSON body parsing, logs API calls, mounts routes from `server/routes.ts`, and wires Vite middleware in dev or static assets in prod.
- Storage: In-memory `MemStorage` (`server/storage.ts`) keyed by short codes (`nanoid`). Stores games, players, and assignments; resets on restart. Assignment algorithm shuffles players and assigns next 5 recipients circularly; shuffle regenerates assignments and keeps players.
- API contract (`shared/routes.ts`): POST `/api/games` { playerNames[] } → { code }; GET `/api/games/:code` → { game, players, assignments }; PUT `/api/games/:code/shuffle`; PUT `/api/games/:code/players/:id` { name }. Validation via Zod; unique-name check on create is enforced server-side in `server/routes.ts`.

Frontend shape
- Routes: `client/src/App.tsx` uses Wouter: `/` → `Home`, `/game/:code` → `GameResults`.
- Home: `CreateGameForm` is a two-step flow (choose count 6–20, then names) and creates a game; on success navigates to `/game/{code}`.
- Results: `GameResults` fetches via `useGame`, supports shuffle (`useShuffleGame`), toggles cards/list, and triggers confetti. `AssignmentCard` allows inline giver name edits hitting `/api/games/{code}/players/{id}` then invalidates the query cache; `ResultsTable` renders the list view.
- Query hooks live in `client/src/hooks/use-games.ts` and rely on the shared route schemas for parsing.

Gotchas / tips
- Everything is in-memory—any server restart wipes games. No database configured despite Drizzle schemas existing for types.
- Minimum players: 6 enforced in both client form schema and server validation; creation also fails if names are duplicated.
- Build outputs go to `dist/`; static serving expects `dist/public`. Ensure `npm run build` runs before `npm start`.
- Test IDs follow `{action}-{target}` patterns; only formal check is TypeScript (`npm run check`).
