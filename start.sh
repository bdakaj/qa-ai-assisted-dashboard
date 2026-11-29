#!/bin/bash
# Start the QA AI-assisted Dashboard and open it in the browser.
set -e

cd "$(dirname "$0")"
PORT="${QA_DASH_PORT:-4317}"

if lsof -ti "tcp:$PORT" >/dev/null 2>&1; then
  echo "Dashboard already running on port $PORT."
else
  node server.js "$@" &
  sleep 1.5
fi

open "http://localhost:$PORT"
wait
