#!/usr/bin/env bash
# Deploy enwords-com to Cloudflare Workers via OpenNext, populating
# Workers Static Assets incremental cache (.open-next/assets/cdn-cgi/_next_cache)
# and validating cache integrity before deploying and purging the zone cache.
set -euo pipefail
cd "$(dirname "$0")/.."
if [ -z "${CLOUDFLARE_API_TOKEN:-}" ] && [ -f "$HOME/.config/cloudflare/api-token" ]; then
  export CLOUDFLARE_API_TOKEN="$(cat "$HOME/.config/cloudflare/api-token")"
fi
# Wrangler's fetch ignores proxy env vars and fails direct behind this
# egress; preload undici env proxy.
export NODE_OPTIONS="--import $PWD/scripts/proxy-preload.mjs ${NODE_OPTIONS:-}"
# Copy .open-next/cache into .open-next/assets/cdn-cgi/_next_cache for
# StaticAssetsIncrementalCache, verify cache integrity, then run wrangler deploy.
./node_modules/.bin/opennextjs-cloudflare populateCache remote
node scripts/static-cache-check.mjs --require-artifacts
OPEN_NEXT_DEPLOY=true ./node_modules/.bin/wrangler deploy

ZONE_RESP="$(curl -sS --fail-with-body -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  "https://api.cloudflare.com/client/v4/zones?name=enwords.com")" || {
  echo "ERROR: Worker已部署但purge失败 (zone lookup failed)" >&2
  exit 1
}
ZONE_ID="$(printf '%s' "$ZONE_RESP" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const j=JSON.parse(s);if(!j.success||!j.result?.[0]?.id){process.stderr.write('Zone lookup JSON invalid: '+s+'\n');process.exit(1)}console.log(j.result[0].id)})")" || {
  echo "ERROR: Worker已部署但purge失败 (invalid zone lookup JSON)" >&2
  exit 1
}

PURGE_RESP="$(curl -sS --fail-with-body -X POST -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" -H "Content-Type: application/json" \
  --data '{"purge_everything":true}' \
  "https://api.cloudflare.com/client/v4/zones/$ZONE_ID/purge_cache")" || {
  echo "ERROR: Worker已部署但purge失败 (Cloudflare purge HTTP request failed)" >&2
  exit 1
}
printf '%s' "$PURGE_RESP" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const j=JSON.parse(s);if(j.success!==true){process.stderr.write('Purge API returned success!=true: '+s+'\n');process.exit(1)}})" || {
  echo "ERROR: Worker已部署但purge失败 (Cloudflare purge API returned success=false)" >&2
  exit 1
}
echo "Zone cache purged."
