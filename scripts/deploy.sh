#!/usr/bin/env bash
# Deploy enwords-com to Cloudflare Workers via OpenNext, populating
# Workers Static Assets incremental cache (.open-next/assets/cdn-cgi/_next_cache)
# and validating cache integrity before deploying and purging the zone cache.
set -euo pipefail
cd "$(dirname "$0")/.."
if [ -z "${CLOUDFLARE_API_TOKEN:-}" ] && [ -f "$HOME/.config/cloudflare/api-token" ]; then
  export CLOUDFLARE_API_TOKEN="$(cat "$HOME/.config/cloudflare/api-token")"
fi
# Ensure Node https.request callers (e.g. node-fetch SDKs) also route via
# the env proxy CONNECT tunnel behind this host's TLS-intercepting egress.
# Wrangler itself uses undici.EnvHttpProxyAgent when https_proxy is set.
if [ -n "${https_proxy:-${HTTPS_PROXY:-}}" ]; then
  export NODE_OPTIONS="--import $PWD/scripts/proxy-preload.mjs ${NODE_OPTIONS:-}"
fi
# Copy .open-next/cache into .open-next/assets/cdn-cgi/_next_cache for
# StaticAssetsIncrementalCache, prune any stale Build IDs, verify cache
# integrity, run wrangler deploy, and log per-stage timings.
DEPLOY_T0=$SECONDS

T_STAGE=$SECONDS
./node_modules/.bin/opennextjs-cloudflare populateCache remote
echo "[deploy] populateCache remote: $((SECONDS - T_STAGE))s"

T_STAGE=$SECONDS
node scripts/materialize-static-assets.mjs --require
echo "[deploy] materialize-static-assets: $((SECONDS - T_STAGE))s"

# Guard against re-running deploy.sh on a dirty .open-next directory: remove any
# stale Build ID cache directories so Wrangler never scans or uploads them.
if [ -s ".open-next/assets/BUILD_ID" ] && [ -d ".open-next/assets/cdn-cgi/_next_cache" ]; then
  CURRENT_BUILD_ID="$(tr -d '[:space:]' < .open-next/assets/BUILD_ID)"
  if [ -n "$CURRENT_BUILD_ID" ]; then
    PRUNED_DIRS=0
    for d in .open-next/assets/cdn-cgi/_next_cache/*; do
      [ -d "$d" ] || continue
      base="$(basename "$d")"
      if [ "$base" != "$CURRENT_BUILD_ID" ] && [ "$base" != "__fetch" ]; then
        rm -rf "$d"
        PRUNED_DIRS=$((PRUNED_DIRS + 1))
      fi
    done
    if [ -d ".open-next/assets/cdn-cgi/_next_cache/__fetch" ]; then
      for d in .open-next/assets/cdn-cgi/_next_cache/__fetch/*; do
        [ -d "$d" ] || continue
        if [ "$(basename "$d")" != "$CURRENT_BUILD_ID" ]; then
          rm -rf "$d"
          PRUNED_DIRS=$((PRUNED_DIRS + 1))
        fi
      done
    fi
    if [ "$PRUNED_DIRS" -gt 0 ]; then
      echo "[deploy] pruned $PRUNED_DIRS stale Build ID cache dir(s)"
    fi
  fi
fi

T_STAGE=$SECONDS
node scripts/static-cache-check.mjs --require-artifacts
echo "[deploy] static-cache-check: $((SECONDS - T_STAGE))s"

if [ -d ".open-next/assets" ]; then
  ASSET_STATS="$(du -sh .open-next/assets | cut -f1)"
  ASSET_FILES="$(find .open-next/assets -type f | wc -l | tr -d ' ')"
  CACHE_FILES=0
  CACHE_STATS="0"
  if [ -d ".open-next/assets/cdn-cgi/_next_cache" ]; then
    CACHE_FILES="$(find .open-next/assets/cdn-cgi/_next_cache -type f | wc -l | tr -d ' ')"
    CACHE_STATS="$(du -sh .open-next/assets/cdn-cgi/_next_cache | cut -f1)"
  fi
  EGRESS_MODE="direct"
  if [ -n "${https_proxy:-${HTTPS_PROXY:-}}" ]; then
    PROXY_HOSTPORT="$(node -e "const u=new URL(process.env.https_proxy||process.env.HTTPS_PROXY);console.log(u.host)" 2>/dev/null || echo "configured")"
    EGRESS_MODE="proxy($PROXY_HOSTPORT)"
  fi
  echo "[deploy] egress=$EGRESS_MODE | assets=$ASSET_FILES files ($ASSET_STATS, .cache=$CACHE_FILES files / $CACHE_STATS) | wrangler bulk concurrency=3 (fixed)"
fi

T_STAGE=$SECONDS
OPEN_NEXT_DEPLOY=true ./node_modules/.bin/wrangler deploy
echo "[deploy] wrangler deploy: $((SECONDS - T_STAGE))s"

T_PURGE=$SECONDS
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
echo "Zone cache purged. ([deploy] purge: $((SECONDS - T_PURGE))s, total deploy.sh: $((SECONDS - DEPLOY_T0))s)"
