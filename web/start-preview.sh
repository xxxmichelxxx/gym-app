#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
PULSELOG_PREVIEW_PORT=8765
while ss -H -ltn "sport = :$PULSELOG_PREVIEW_PORT" 2>/dev/null | rg -q .; do
  PULSELOG_PREVIEW_PORT=$((PULSELOG_PREVIEW_PORT + 1))
done
echo "Violet Forge Vorschau: http://localhost:$PULSELOG_PREVIEW_PORT"
echo "Zum Beenden Ctrl+C drücken."
python3 -m http.server "$PULSELOG_PREVIEW_PORT" --bind 127.0.0.1 &
server_pid=$!
trap 'kill "$server_pid" 2>/dev/null || true' EXIT
sleep 1
if command -v xdg-open >/dev/null 2>&1; then
  xdg-open "http://localhost:$PULSELOG_PREVIEW_PORT" >/dev/null 2>&1 || true
fi
wait "$server_pid"
