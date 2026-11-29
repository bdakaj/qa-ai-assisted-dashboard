#!/bin/bash
# Keep the dashboard running in the background: starts at login, restarts if it crashes.
# Undo with ./uninstall-launchd.sh. Logs go to ~/Library/Logs/qa-ai-assisted-dashboard.log.
set -e

cd "$(dirname "$0")"
LABEL="com.qa-ai-assisted-dashboard"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
NODE="$(command -v node)"
LOG="$HOME/Library/Logs/qa-ai-assisted-dashboard.log"

if [ -z "$NODE" ]; then
  echo "node is not on PATH." >&2
  exit 1
fi

# launchd starts with a bare PATH; runs need node, python3, git, jira and claude (real mode only),
# so record the PATH of the shell that ran this script.
mkdir -p "$HOME/Library/LaunchAgents"
cat > "$PLIST" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key>
  <array>
    <string>$NODE</string>
    <string>$PWD/server.js</string>
  </array>
  <key>WorkingDirectory</key><string>$PWD</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PATH</key><string>$PATH</string>
    <key>HOME</key><string>$HOME</string>
  </dict>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><dict><key>SuccessfulExit</key><false/></dict>
  <key>StandardOutPath</key><string>$LOG</string>
  <key>StandardErrorPath</key><string>$LOG</string>
</dict>
</plist>
PLIST

launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$PLIST"
echo "Installed $LABEL → http://localhost:${QA_DASH_PORT:-4317}  (log: $LOG)"
