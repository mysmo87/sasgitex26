#!/bin/bash
# SAS booth kiosk: offline backup. Double-click to start, close this window to stop.
cd "$(dirname "$0")/.."
if ! command -v node >/dev/null 2>&1; then echo "Node.js is not installed. See offline/README.md."; read -r -p "Press Enter to close."; exit 1; fi
if [ ! -d node_modules ]; then echo "First-time setup is missing: run \"npm install\" once while online. See offline/README.md."; read -r -p "Press Enter to close."; exit 1; fi
export OFFLINE_MODE=true
# passport QR codes open the course list on the live site, over the visitor's own mobile data
export PUBLIC_BASE_URL=https://sasgitex26-production.up.railway.app/
export PORT=3000
echo "Starting the SAS kiosk in offline mode on http://localhost:3000 ..."
(sleep 3; open http://localhost:3000/) &
node server/index.js
