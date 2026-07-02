# LiveKit media server

TwoGether needs a LiveKit server for the actual audio/video. It can't run on
Vercel (serverless can't hold a persistent WebRTC server), so it lives
separately. You have two options.

## Option A — LiveKit Cloud (recommended, what we deploy to) ✅

Managed, free tier, zero server admin. ~2 minutes:

1. Sign up at **https://cloud.livekit.io**.
2. Create a project. LiveKit gives you three values — copy them into `.env.local`
   (and later into your Vercel env vars):

   ```bash
   NEXT_PUBLIC_LIVEKIT_URL="wss://<your-project>.livekit.cloud"
   LIVEKIT_API_KEY="API..."
   LIVEKIT_API_SECRET="..."
   ```

That's it — the app's token endpoint (`/api/livekit/token`) works against Cloud
with no code changes.

> **Free-tier watch:** LiveKit Cloud free tier includes ~50 GB egress/month and
> caps concurrent participants. Fine for a couple app; a busy group calling for
> hours could approach the egress cap — monitor it in the Cloud dashboard.

## Option B — Self-host for local dev (or full self-ownership)

Run LiveKit locally in Docker for offline development:

```bash
cd docker
docker compose up
```

This starts LiveKit on `ws://localhost:7880` with the dev credentials
`devkey` / `secret`, which already match the LiveKit block in `.env.example`.
So for local dev you can leave those defaults and skip Cloud entirely.

### Self-hosting in production (Oracle Cloud Free Tier)

If you'd rather fully self-host (per the original brief), the shape is:

1. Create an **Oracle Cloud Always Free** VM (Ampere A1, Ubuntu).
2. Open ports **7880/tcp**, **7881/tcp**, and **50000–60000/udp** in the VM's
   security list + `ufw`.
3. Point a subdomain (e.g. `livekit.yourdomain.com`) at the VM's public IP.
4. Run LiveKit with real keys + TLS. The LiveKit generator makes this easy:
   ```bash
   docker run --rm -it livekit/generate   # produces a prod config + caddy TLS
   ```
5. Set `NEXT_PUBLIC_LIVEKIT_URL="wss://livekit.yourdomain.com"` plus your real
   `LIVEKIT_API_KEY` / `LIVEKIT_API_SECRET`.

The application code is identical for Cloud and self-host — only the three env
vars change.
