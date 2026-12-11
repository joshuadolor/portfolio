#!/usr/bin/env bash
# Build output is already in dist/ (the workflow builds it first).
# Uploads the static archive to the Hostinger website and deploys it through
# the Hostinger API, then verifies the live index.html matches the build.
set -euo pipefail

API="https://developers.hostinger.com"
SITE_DOMAIN="${SITE_DOMAIN:-joshuadolor.com}"
HOSTINGER_USERNAME="${HOSTINGER_USERNAME:-u548865543}"
ARCHIVE="site.zip"
MAX_POLLS=60

die() { echo "::error::$*" >&2; exit 1; }
info() { echo "$*"; }

[[ -n "${HOSTINGER_API_TOKEN:-}" ]] || die "HOSTINGER_API_TOKEN is not set. Add it under Settings → Secrets and variables → Actions → New repository secret."
[[ -f dist/index.html ]] || die "dist/index.html is missing — run npm run build first."
command -v jq >/dev/null || die "jq is required."
command -v zip >/dev/null || die "zip is required."

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
( cd dist && zip -qr "${TMP}/${ARCHIVE}" . -x "*.DS_Store" )
[[ -s "${TMP}/${ARCHIVE}" ]] || die "archive is empty"

LOCAL_HASH="$(sha256sum < dist/index.html | cut -c1-12)"
LOCAL_SIZE="$(wc -c < dist/index.html | tr -d ' ')"
info "build: index.html ${LOCAL_HASH} (${LOCAL_SIZE} bytes), archive $(du -h "${TMP}/${ARCHIVE}" | cut -f1)"
info "target: ${SITE_DOMAIN} (${HOSTINGER_USERNAME})"

api_get() {
  curl -sS -H "Authorization: Bearer ${HOSTINGER_API_TOKEN}" "${API}$1"
}

info "requesting upload URL..."
UPLOAD_JSON="$(curl -sS -X POST "${API}/api/hosting/v1/files/upload-urls" \
  -H "Authorization: Bearer ${HOSTINGER_API_TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"${HOSTINGER_USERNAME}\",\"domain\":\"${SITE_DOMAIN}\"}")"

URL="$(jq -r '.url // empty' <<<"$UPLOAD_JSON")"
AUTH_KEY="$(jq -r '.auth_key // empty' <<<"$UPLOAD_JSON")"
REST_KEY="$(jq -r '.rest_auth_key // empty' <<<"$UPLOAD_JSON")"
[[ -n "$URL" && -n "$AUTH_KEY" ]] || die "could not get upload credentials: $(jq -c 'del(.auth_key,.rest_auth_key)' <<<"$UPLOAD_JSON")"

SIZE="$(wc -c < "${TMP}/${ARCHIVE}" | tr -d ' ')"
info "uploading ${SIZE} bytes..."
CREATE_CODE="$(curl -sS -o "${TMP}/create.out" -w '%{http_code}' -X POST "${URL}/${ARCHIVE}?override=true" \
  -H "X-Auth: ${AUTH_KEY}" -H "X-Auth-Rest: ${REST_KEY}" \
  -H "Tus-Resumable: 1.0.0" -H "Upload-Length: ${SIZE}" -H "Upload-Offset: 0")"
[[ "$CREATE_CODE" == "201" ]] || die "TUS create failed (HTTP ${CREATE_CODE}): $(cat "${TMP}/create.out")"

PATCH_CODE="$(curl -sS -o "${TMP}/patch.out" -w '%{http_code}' -X PATCH "${URL}/${ARCHIVE}?override=true" \
  -H "X-Auth: ${AUTH_KEY}" -H "X-Auth-Rest: ${REST_KEY}" \
  -H "Tus-Resumable: 1.0.0" -H "Content-Type: application/offset+octet-stream" \
  -H "Upload-Offset: 0" --data-binary "@${TMP}/${ARCHIVE}")"
[[ "$PATCH_CODE" == "204" ]] || die "TUS upload failed (HTTP ${PATCH_CODE}): $(cat "${TMP}/patch.out")"

poll_job() {
  local job="$1" status="" i
  for ((i = 1; i <= MAX_POLLS; i++)); do
    local body
    body="$(api_get "/api/hosting/v1/jobs/${job}")" || return 1
    status="$(jq -r '.status // empty' <<<"$body")"
    case "$status" in
      succeeded|success|completed) return 0 ;;
      failed|error) echo "job ${job} failed: $(jq -c '.error // .' <<<"$body")" >&2; return 1 ;;
    esac
    sleep 5
  done
  echo "job ${job} timed out (last status: ${status:-unknown})" >&2
  return 1
}

deploy_archive() {
  # Prints "<http_code>\n<body>" for the deploy request.
  curl -sS -X POST "${API}/api/hosting/v2/accounts/${HOSTINGER_USERNAME}/websites/${SITE_DOMAIN}/deploy" \
    -H "Authorization: Bearer ${HOSTINGER_API_TOKEN}" \
    -H "Content-Type: application/json" \
    -d "{\"archive_path\":\"${ARCHIVE}\"}" \
    -w $'\n%{http_code}'
}

info "deploying..."
for attempt in 1 2 3; do
  RESP="$(deploy_archive)"
  CODE="${RESP##*$'\n'}"
  BODY="${RESP%$'\n'*}"
  JOB="$(jq -r '.job_id // empty' <<<"$BODY" 2>/dev/null || true)"
  [[ -n "$JOB" ]] || die "deploy failed (HTTP ${CODE}): ${BODY}"

  if [[ "$CODE" == "202" ]]; then
    poll_job "$JOB" || die "deploy job ${JOB} did not succeed"
    info "deploy: succeeded"
    break
  elif [[ "$CODE" == "409" ]]; then
    info "another deploy is running (job ${JOB}); waiting for it, then retrying"
    poll_job "$JOB" || true
    [[ "$attempt" -lt 3 ]] || die "deploy still conflicts after 3 attempts"
  else
    die "deploy failed (HTTP ${CODE}): ${BODY}"
  fi
done

info "verifying live site..."
LIVE_HASH=""
for ((i = 1; i <= 24; i++)); do
  LIVE_HASH="$(curl -fsS "https://${SITE_DOMAIN}/" 2>/dev/null | sha256sum | cut -c1-12 || true)"
  [[ "$LIVE_HASH" == "$LOCAL_HASH" ]] && break
  sleep 5
done
[[ "$LIVE_HASH" == "$LOCAL_HASH" ]] || die "live index.html hash ${LIVE_HASH:-unavailable} != build ${LOCAL_HASH}"

TITLE="$(curl -fsS "https://${SITE_DOMAIN}/" | grep -o '<title>[^<]*' | head -1 | sed 's/<title>//')"
[[ -n "$TITLE" ]] || die "live page has no title"
PRIVACY="$(curl -s -o /dev/null -w '%{http_code}' "https://${SITE_DOMAIN}/privacy/")"
[[ "$PRIVACY" == "200" ]] || die "/privacy/ returned ${PRIVACY}"

info "live: ${TITLE} (${LIVE_HASH}), /privacy/ ${PRIVACY}"
info "done"
