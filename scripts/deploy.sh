#!/usr/bin/env bash
# Deploy enwords-com to Cloudflare Workers via OpenNext, then purge the
# zone cache. HTML is edge-cached for a day (cache rule on enwords.com)
# because the Worker re-renders prerendered pages and intermittently
# exceeds CPU limits (error 1102); the purge makes each deploy visible
# immediately despite the long edge TTL.
set -euo pipefail
cd "$(dirname "$0")/.."
if [ -z "${CLOUDFLARE_API_TOKEN:-}" ] && [ -f "$HOME/.config/cloudflare/api-token" ]; then
  export CLOUDFLARE_API_TOKEN="$(cat "$HOME/.config/cloudflare/api-token")"
fi
# Wrangler's fetch ignores proxy env vars and fails direct behind this
# egress; preload undici env proxy.
export NODE_OPTIONS="--import $PWD/scripts/proxy-preload.mjs ${NODE_OPTIONS:-}"
# OPEN_NEXT_DEPLOY stops wrangler from detecting the OpenNext project and
# delegating back to `opennextjs-cloudflare deploy` (which re-runs the
# populate-cache scan over .open-next/cache before calling wrangler again).
OPEN_NEXT_DEPLOY=true ./node_modules/.bin/wrangler deploy
ZONE_ID="$(curl -s -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  "https://api.cloudflare.com/client/v4/zones?name=enwords.com" \
  | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>console.log(JSON.parse(s).result[0].id))")"
curl -s -X POST -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" -H "Content-Type: application/json" \
  --data '{"purge_everything":true}' \
  "https://api.cloudflare.com/client/v4/zones/$ZONE_ID/purge_cache" >/dev/null
echo "Zone cache purged."
