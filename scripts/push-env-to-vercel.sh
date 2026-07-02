#!/usr/bin/env bash
#
# Push production environment variables to Vercel from .env.local.
#
# Prereqs:  npm i -g vercel  &&  vercel login  &&  vercel link
# Run from the project root:  bash scripts/push-env-to-vercel.sh
#
# Skips the localhost-only URLs (you set those to the real domain separately)
# and mints a fresh CRON_SECRET for production.

set -euo pipefail

ENV_FILE=".env.local"
# These are localhost in dev — set to the prod domain after your first deploy.
SKIP_KEYS=" AUTH_URL NEXT_PUBLIC_APP_URL "

if [ ! -f "$ENV_FILE" ]; then
  echo "❌ $ENV_FILE not found. Run from the project root."
  exit 1
fi

if ! command -v vercel >/dev/null 2>&1; then
  echo "❌ Vercel CLI not found. Run: npm i -g vercel && vercel login && vercel link"
  exit 1
fi

echo "Pushing env vars to Vercel (production)…"
while IFS= read -r line || [ -n "$line" ]; do
  # Skip comments and blank lines.
  case "$line" in \#*|"") continue ;; esac
  [ "${line#*=}" = "$line" ] && continue  # no '=' → skip

  key="${line%%=*}"
  val="${line#*=}"
  # Trim whitespace around the key.
  key="$(printf '%s' "$key" | tr -d '[:space:]')"
  # Strip one layer of surrounding double quotes from the value.
  val="${val%\"}"; val="${val#\"}"

  case "$SKIP_KEYS" in
    *" $key "*) echo "  ↷ skip $key  (set to prod domain manually)"; continue ;;
  esac

  # Remove any existing value so re-runs are idempotent, then add.
  vercel env rm "$key" production -y >/dev/null 2>&1 || true
  printf '%s' "$val" | vercel env add "$key" production >/dev/null
  echo "  ✓ $key"
done < "$ENV_FILE"

# Fresh secret for the cleanup cron (Vercel sends it as the Authorization header).
CRON="$(openssl rand -base64 32)"
vercel env rm CRON_SECRET production -y >/dev/null 2>&1 || true
printf '%s' "$CRON" | vercel env add CRON_SECRET production >/dev/null
echo "  ✓ CRON_SECRET (freshly generated)"

echo
echo "Done. Next:"
echo "  1. Deploy once (preview):        vercel"
echo "  2. Set the prod URL:             echo -n 'https://YOUR-DOMAIN' | vercel env add NEXT_PUBLIC_APP_URL production"
echo "  3. Add that domain's redirect URI in Google Cloud Console"
echo "  4. Ship it:                      vercel --prod"
