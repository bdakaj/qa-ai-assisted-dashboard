#!/bin/bash
# Start the QA AI-assisted Dashboard in demo mode (if not already running) and open it.
# Usage: ./start-demo.sh          start + open the browser
#        ./start-demo.sh stop     stop it
# The server runs detached, so closing the terminal does not stop it.

DIR="$(cd "$(dirname "$0")" && pwd)"
PORT="${QA_DASH_PORT:-4317}"
URL="http://localhost:$PORT"
LOG="${TMPDIR:-/tmp}/qa-ai-assisted-dashboard.log"

if [ "$1" = "stop" ]; then
  PIDS="$(lsof -ti "tcp:$PORT" 2>/dev/null)"
  if [ -n "$PIDS" ]; then kill $PIDS && echo "Stopped the dashboard on port $PORT."; else echo "Nothing running on port $PORT."; fi
  exit 0
fi

if lsof -ti "tcp:$PORT" >/dev/null 2>&1; then
  echo "Something is already running on port $PORT → $URL"
  echo "(If it's another dashboard, stop it first: $0 stop)"
else
  echo "Starting QA AI-assisted Dashboard (demo mode)..."
  cd "$DIR" || exit 1
  nohup node server.js --demo >"$LOG" 2>&1 &
  disown
  for _ in $(seq 1 15); do
    [ "$(curl -s -o /dev/null -w '%{http_code}' "$URL")" = "200" ] && break
    sleep 1
  done
  if [ "$(curl -s -o /dev/null -w '%{http_code}' "$URL")" != "200" ]; then
    echo "Dashboard did not come up. Last log lines:"
    tail -n 20 "$LOG"
    exit 1
  fi
  echo "QA AI-assisted Dashboard running → $URL  (log: $LOG)"
fi

open "$URL"
