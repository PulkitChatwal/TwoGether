# TwoGether 💕

A warm, intimate video-calling app for couples and small groups (2–6 people).
Not a Zoom clone — think dusk gradients, floating hearts, couple photos, and a
quick game together, all in a private little room you can send to one person.

> **Status:** Phase 1 (scaffold) complete. See [Build roadmap](#build-roadmap).

## Tech stack (all free tier / open source)

| Concern            | Choice                                              |
| ------------------ | --------------------------------------------------- |
| Framework          | Next.js 14 (App Router) · TypeScript (strict)       |
| Styling            | Tailwind CSS + custom warm design system            |
| Animation          | Framer Motion                                       |
| Media / SFU        | **LiveKit** (self-hosted, open source)              |
| Auth               | Auth.js (NextAuth) — passwordless magic link        |
| Database           | Neon Postgres + Drizzle ORM                         |
| Email              | Resend (magic links + invites)                      |
| File storage       | Any S3-compatible provider (default: Supabase Storage) |
| Realtime game/emoji| LiveKit data channels (no extra WebSocket service)  |
| Hosting            | Vercel (frontend) + a small VM for LiveKit          |

## Deploying

Ready to ship on Vercel's free tier — see **[DEPLOYMENT.md](DEPLOYMENT.md)** for
the full Vercel-CLI walkthrough (env vars, Google OAuth prod config, cron).

## Quick start

```bash
# 1. Install deps
npm install

# 2. Copy env template (no secrets needed to run the scaffold)
cp .env.example .env.local

# 3. Run
npm run dev        # http://localhost:3000
```

The landing page and navigation work with **zero configuration**. Feature
routes (room, privacy) show tasteful placeholders labeled with the phase that
builds them. **Auth is live** — sending magic links needs `AUTH_SECRET` +
`DATABASE_URL` (to persist the token) and `RESEND_API_KEY` (to email it). In
dev, if `RESEND_API_KEY` is missing the link is logged to the server console
instead of emailed, so you only need Neon + a secret to sign in locally. The
login page itself renders with zero config.

### Database (Phase 2+)

```bash
# 1. Put your Neon pooled connection string in .env.local as DATABASE_URL
# 2. Generate SQL from the Drizzle schema (no DB needed):
npm run db:generate
# 3. Apply migrations to your Neon database:
npm run db:migrate
# (or `npm run db:studio` to browse data)
```

Auth needs `AUTH_SECRET` too — generate one with `npx auth secret` or
`openssl rand -base64 32`.

### Scripts

| Script               | Does                              |
| -------------------- | --------------------------------- |
| `npm run dev`        | Dev server                        |
| `npm run build`      | Production build                  |
| `npm run typecheck`  | `tsc --noEmit` (strict)           |
| `npm run lint`       | Next lint                         |
| `npm run format`     | Prettier (+ Tailwind class sort)  |

## Project structure

```
src/
├── app/                    # App Router routes
│   ├── layout.tsx          # Root layout — fonts, dark theme, global bg
│   ├── page.tsx            # Landing page
│   ├── globals.css         # Design tokens + base styles
│   ├── login/              # Phase 2 — magic-link sign in
│   ├── room/new/           # Phase 4 — room creation
│   ├── privacy/ · terms/   # Phase 9 — legal + consent
│   └── api/                # Route handlers (auth, livekit token, r2, cron)
├── components/
│   ├── ui/                 # Shared primitives (Logo, PhasePlaceholder, …)
│   ├── landing/            # Marketing page sections
│   ├── call/               # Phase 4 — video grid, controls, lobby
│   ├── reactions/          # Phase 6 — floating emoji reactions
│   ├── screenshot/         # Phase 7 — canvas compositing + gallery
│   └── games/              # Phase 8 — tic-tac-toe (pluggable game module)
├── lib/
│   ├── env.ts              # Validated env + feature-availability flags
│   ├── utils.ts            # cn() etc.
│   ├── db/                 # Phase 2 — Drizzle schema + client
│   ├── auth/               # Phase 2 — Auth.js config
│   └── livekit/            # Phase 3/4 — token minting, room helpers
├── hooks/                  # Client hooks (data channel, media, …)
└── types/                  # Shared types (game state, reactions, …)
docker/                     # Phase 3 — self-hosted LiveKit compose + config
```

The design system lives in **`tailwind.config.ts`** (tokens) +
**`src/app/globals.css`** (CSS variables, dark-by-default). Colors are warm
coral/blush/plum on a dusk background; fonts are Fraunces (display serif) +
Plus Jakarta Sans (UI).

## Service setup (needed from Phase 2 onward)

Each service has a free tier. Detailed steps land as we reach each phase; the
short version:

- **Neon** — create a project, copy the *pooled* `DATABASE_URL` → `.env.local`.
- **Resend** — verify a domain, create an API key → `RESEND_API_KEY`, set
  `EMAIL_FROM`. Free tier: 3k emails/mo, 100/day.
- **LiveKit** — **production uses LiveKit Cloud free tier** (2-min setup: sign up,
  copy the 3 values). For offline dev, `cd docker && docker compose up` runs a
  local server with `devkey`/`secret` defaults. Full instructions +
  Oracle-self-host notes in [`docker/README.md`](docker/README.md). Set
  `NEXT_PUBLIC_LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`.
- **Object storage (optional)** — any S3-compatible provider via the `STORAGE_*`
  env vars. Default is **Supabase Storage** (open-source, free tier): create a
  **public** bucket `twogether-memories`, then Project Settings → Storage → S3
  connection for the endpoint/region/keys. Backblaze B2, Cloudflare R2, MinIO,
  and Storj work with the same vars (see `.env.example`). Without storage,
  screenshots still download to the device — only the shared gallery needs it.

> ⚠️ **Free-tier watch:** Resend (3k emails/mo), Supabase Storage (~1 GB), Neon (0.5 GB).
> Anything that could approach a limit is flagged in code comments as we build.

## Build roadmap

- [x] **1. Scaffold** — Next.js + TS + Tailwind, design system, folder layout, `.env.example`
- [x] **2. Auth + DB** — magic link (Auth.js v5 + Resend), Drizzle schema (users/rooms/invites/screenshots), route-protecting middleware
- [x] **3. LiveKit** — Cloud setup + local Docker dev server + membership-gated access-token endpoint (`/api/livekit/token`)
- [x] **4. Core call UI** — room create, invite links, join flow, lobby, grid/speaker auto-switch, controls + device picker (verified live against LiveKit Cloud + Neon)
- [x] **4b. Guest join** — invitees open the link (e.g. shared via WhatsApp), enter a name, and join with **no account / no email** (signed guest cookie, invite-gated, capacity enforced across members + guests). Only the room creator needs an account.
- [x] **5. Screen share** — toggle + "who's sharing" indicator + audio caveat tooltip (tab vs system audio)
- [x] **6. Emoji reactions** — data-channel wiring + randomized floating animations over each tile (verified live)
- [x] **7. Couple screenshot** — one-time consent gate + canvas composite + synced flash + S3-compatible upload (Supabase/B2/MinIO/R2) + memories gallery (consent + capture verified live; upload needs storage keys)
- [x] **8. Tic-tac-toe** — data-channel state sync + slide-in overlay, pluggable game module (seat assignment + moves verified live)
- [x] **9. Consent + legal + cleanup cron + rate limits** — consent gate (verified), Privacy/Terms pages, invite rate-limit (10/hr), Vercel Cron TTL cleanup (`/api/cron/cleanup`, verified), delete-my-data via rooms dashboard (verified — cascade confirmed)
- [x] **10. Polish** — rooms dashboard, warm empty/error states, global error boundary, mobile-scrollable control/reaction bars, hydration fix

## License

Open source. Built to run entirely on free tiers.
