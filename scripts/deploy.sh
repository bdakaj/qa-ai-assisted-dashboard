#!/bin/bash
# Deploy a published release, health-check it, and roll back if the check fails.
#
#   scripts/deploy.sh <env> <tag> [--drill-fail-health] [--force]
#   scripts/deploy.sh <env> --rollback [<tag>]        (same as scripts/rollback.sh)
#
# <env> reads deploy/<env>.env, which sets:
#   REPO   owner/name of the GitHub repo that holds the releases
#   ROOT   install folder: releases/<tag>/, current -> releases/<tag>, logs
#   PORT   port the dashboard listens on
#   START  command run inside $ROOT/current to start the server (use exec)
#
# Every stage appends a timestamped line to $ROOT/deploy-log.jsonl.
# It never runs on a timer; you run it.
#
#   --drill-fail-health  rollback drill: the health check expects a wrong
#                        version, so the automatic rollback runs for real.
#   --force              deploy even if a skill run is in progress.
set -euo pipefail

HERE="$(cd "$(dirname "$0")/.." && pwd)"
ENV_NAME="${1:-}"
[ -n "$ENV_NAME" ] && shift || { sed -n '2,20p' "$0"; exit 2; }
ENV_FILE="$HERE/deploy/$ENV_NAME.env"
[ -f "$ENV_FILE" ] || { echo "No $ENV_FILE"; exit 2; }
# shellcheck disable=SC1090
source "$ENV_FILE"
: "${REPO:?}" "${ROOT:?}" "${PORT:?}" "${START:?}"

MODE=deploy TAG="" DRILL=0 FORCE=0
while [ $# -gt 0 ]; do
  case "$1" in
    --rollback) MODE=rollback ;;
    --drill-fail-health) DRILL=1 ;;
    --force) FORCE=1 ;;
    v*) TAG="$1" ;;
    *) echo "Unknown argument: $1"; exit 2 ;;
  esac
  shift
done

mkdir -p "$ROOT/releases" "$ROOT/downloads"
LOG="$ROOT/deploy-log.jsonl"
PIDFILE="$ROOT/server.pid"
DEPLOY_ID="$(date -u +%Y%m%dT%H%M%SZ)-$$"

now() { node -e 'process.stdout.write(new Date().toISOString())'; }
log() { # stage status [detail]
  local d="${3:-}"
  d="${d//\\/\\\\}"; d="${d//\"/\\\"}"
  printf '{"ts":"%s","id":"%s","env":"%s","tag":"%s","stage":"%s","status":"%s","detail":"%s"}\n' \
    "$(now)" "$DEPLOY_ID" "$ENV_NAME" "$TAG" "$1" "$2" "$d" >> "$LOG"
  printf '%s  %-10s %-6s %s\n' "$(date +%H:%M:%S)" "$1" "$2" "$d"
}
die() { log "$1" fail "$2"; exit 1; }

live_tag() { basename "$(readlink "$ROOT/current" 2>/dev/null || echo none)"; }

check_idle() {
  [ "$FORCE" = 1 ] && return 0
  local body
  body="$(curl -fsS --max-time 3 "http://localhost:$PORT/api/runs" 2>/dev/null || true)"
  if printf '%s' "$body" | grep -q '"status":"running"'; then
    die idle-check "A skill run is in progress on port $PORT. Wait for it, or pass --force."
  fi
}

stop_server() {
  local pid=""
  [ -f "$PIDFILE" ] && pid="$(cat "$PIDFILE")"
  if [ -z "$pid" ] || ! kill -0 "$pid" 2>/dev/null; then
    pid="$(lsof -ti "tcp:$PORT" -sTCP:LISTEN 2>/dev/null | head -1 || true)"
  fi
  if [ -n "$pid" ]; then
    local cmd
    cmd="$(ps -o command= -p "$pid" 2>/dev/null || true)"
    case "$cmd" in
      *server.js*) ;;
      *) die stop "Port $PORT is held by something that isn't the dashboard: $cmd" ;;
    esac
    kill "$pid" 2>/dev/null || true
    for _ in $(seq 1 40); do lsof -ti "tcp:$PORT" -sTCP:LISTEN >/dev/null 2>&1 || break; sleep 0.25; done
    lsof -ti "tcp:$PORT" -sTCP:LISTEN >/dev/null 2>&1 && kill -9 "$pid" 2>/dev/null || true
  fi
  # A leftover listener (e.g. started by hand) must be the dashboard before we touch it.
  local left
  left="$(lsof -ti "tcp:$PORT" -sTCP:LISTEN 2>/dev/null | head -1 || true)"
  if [ -n "$left" ]; then
    case "$(ps -o command= -p "$left" 2>/dev/null)" in
      *server.js*) kill "$left"; sleep 1 ;;
      *) die stop "Port $PORT is still held by another program" ;;
    esac
  fi
  rm -f "$PIDFILE"
}

start_server() {
  # cd first, then background only nohup: `cd && nohup ... &` would background the
  # whole list in a wrapper shell that holds our stdout and owns the recorded PID.
  (
    cd "$ROOT/current" || exit 1
    nohup /bin/bash -c "$START" < /dev/null >> "$ROOT/server.log" 2>&1 &
    echo $! > "$PIDFILE"
  )
}

health() { # expected-version -> 0 if healthy with that version
  local body
  for _ in $(seq 1 40); do
    body="$(curl -fsS --max-time 2 "http://localhost:$PORT/api/health" 2>/dev/null || true)"
    if printf '%s' "$body" | grep -q '"ok":true' && printf '%s' "$body" | grep -q "\"version\":\"$1\""; then
      return 0
    fi
    sleep 0.5
  done
  HEALTH_BODY="${body:-no response}"
  return 1
}

switch_to() { # tag
  stop_server
  ln -sfn "releases/$1" "$ROOT/current"
  start_server
}

rollback() { # target-tag reason
  local target="$1" from
  from="$(live_tag)"
  [ -d "$ROOT/releases/$target" ] || die rollback "No installed release $target to roll back to."
  log rollback start "$from -> $target ($2)"
  switch_to "$target"
  if health "$(cat "$ROOT/releases/$target/VERSION")"; then
    echo "$from" > "$ROOT/previous"
    log rollback pass "$target is live and healthy"
  else
    die rollback "$target did not come back healthy: $HEALTH_BODY"
  fi
}

if [ "$MODE" = rollback ]; then
  TARGET="${TAG:-$(cat "$ROOT/previous" 2>/dev/null || true)}"
  [ -n "$TARGET" ] && [ "$TARGET" != none ] || die rollback "No previous release recorded; pass a tag."
  TAG="$TARGET"
  check_idle
  rollback "$TARGET" "manual"
  exit 0
fi

[ -n "$TAG" ] || { echo "Usage: scripts/deploy.sh <env> <tag>"; exit 2; }
VERSION="${TAG#v}"
log deploy start "$REPO $TAG -> $ROOT (port $PORT)"

# 1. download
DL="$ROOT/downloads/$TAG"
rm -rf "$DL" && mkdir -p "$DL"
gh release download "$TAG" --repo "$REPO" --dir "$DL" --pattern "*.tar.gz" --pattern "*.sha256" \
  || die download "gh release download failed"
log download pass "$(cd "$DL" && ls | tr '\n' ' ')"

# 2. verify checksum
( cd "$DL" && shasum -a 256 -c ./*.sha256 >/dev/null ) || die verify "SHA-256 mismatch"
log verify pass "sha256 $(cut -c1-12 "$DL"/*.sha256)"

# 3. install into a versioned folder
DEST="$ROOT/releases/$TAG"
PREV="$(live_tag)"
[ "$PREV" = "$TAG" ] && die install "$TAG is already live."
rm -rf "$DEST.tmp" && mkdir -p "$DEST.tmp"
tar -xzf "$DL"/*.tar.gz -C "$DEST.tmp" --strip-components=1
[ "$(cat "$DEST.tmp/VERSION")" = "$VERSION" ] || die install "VERSION in the tarball is not $VERSION"
rm -rf "$DEST" && mv "$DEST.tmp" "$DEST"
log install pass "$DEST"

# 4. switch (stop old, point current at the new folder, start)
check_idle
switch_to "$TAG"
[ "$PREV" != none ] && echo "$PREV" > "$ROOT/previous"
log switch pass "$PREV -> $TAG"

# 5. health check; roll back automatically if it fails
EXPECT="$VERSION"
[ "$DRILL" = 1 ] && EXPECT="drill-expects-wrong-version" && log health info "drill: expecting a wrong version on purpose"
if health "$EXPECT"; then
  log health pass "http://localhost:$PORT/api/health -> $VERSION"
  log deploy pass "$TAG live on port $PORT"
else
  log health fail "$HEALTH_BODY"
  [ "$PREV" != none ] || die deploy "Health check failed and there is no previous release."
  rollback "$PREV" "automatic: health check failed"
  log deploy fail "$TAG rolled back to $PREV"
  exit 1
fi
