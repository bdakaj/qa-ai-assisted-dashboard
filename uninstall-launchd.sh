#!/bin/bash
# Stop the background dashboard and remove it from login items.
LABEL="com.qa-ai-assisted-dashboard"
launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
rm -f "$HOME/Library/LaunchAgents/$LABEL.plist"
echo "Removed $LABEL."
